import { OutboxChannel, OutboxStatus, prisma, RoleCode } from "@star-promoters/database";
import { env } from "../config/env";

const BACKOFF_MINUTES = [1, 5, 15, 60];

export async function enqueueOutbox(params: {
  channel: OutboxChannel;
  recipient: string;
  template?: string;
  payload: Record<string, unknown>;
}) {
  return prisma.outbox.create({
    data: {
      channel: params.channel,
      recipient: params.recipient,
      template: params.template ?? null,
      payloadJson: params.payload as object,
      status: OutboxStatus.PENDING,
      attempts: 0,
      maxAttempts: 4,
      nextAttemptAt: new Date(),
    },
  });
}

async function dispatchOutboxItem(item: {
  id: string;
  channel: OutboxChannel;
  recipient: string;
  template: string | null;
  payloadJson: unknown;
}): Promise<{ ok: boolean; error?: string }> {
  if (item.channel === OutboxChannel.CRM) {
    if (env.externalCrmWebhookUrl) {
      try {
        const resp = await fetch(env.externalCrmWebhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(env.externalCrmApiKey ? { Authorization: `Bearer ${env.externalCrmApiKey}` } : {}),
          },
          body: JSON.stringify(item.payloadJson),
        });
        if (!resp.ok) {
          return { ok: false, error: `External CRM returned HTTP ${resp.status}` };
        }
      } catch (e) {
        return { ok: false, error: e instanceof Error ? e.message : "External CRM network failure" };
      }
    }
    // Internal Star Promoters CRM reads directly from the shared PostgreSQL Lead table
    const leadId = (item.payloadJson as { leadId?: string })?.leadId;
    if (leadId) {
      await prisma.lead.updateMany({
        where: { id: leadId },
        data: { crmStatus: "SENT", crmAttempts: { increment: 1 } },
      });
    }
    return { ok: true };
  }

  // Simulated/provider-ready WhatsApp, Email, SMS dispatch
  if (process.env.SIMULATE_OUTBOX_FAILURE === "true") {
    return { ok: false, error: "Simulated transport failure" };
  }

  return { ok: true };
}

export async function processOutboxBatch(limit = 50): Promise<{
  processed: number;
  sent: number;
  retried: number;
  failed: number;
}> {
  const now = new Date();
  const pending = await prisma.outbox.findMany({
    where: {
      status: OutboxStatus.PENDING,
      nextAttemptAt: { lte: now },
    },
    orderBy: { createdAt: "asc" },
    take: limit,
  });

  let sent = 0;
  let retried = 0;
  let failed = 0;

  for (const item of pending) {
    const result = await dispatchOutboxItem(item);
    const nextAttemptNumber = item.attempts + 1;

    if (result.ok) {
      await prisma.outbox.update({
        where: { id: item.id },
        data: {
          status: OutboxStatus.SENT,
          attempts: nextAttemptNumber,
          sentAt: new Date(),
          lastError: null,
        },
      });
      sent++;
      continue;
    }

    const backoffMins = BACKOFF_MINUTES[Math.min(nextAttemptNumber - 1, BACKOFF_MINUTES.length - 1)];
    const nextRetry = new Date(Date.now() + backoffMins * 60 * 1000);

    // Developer Notes Section 6 & 9: Alert after 3 failures; WhatsApp fallback to SMS + Email after 3 failures
    if (nextAttemptNumber >= 3) {
      if (item.channel === OutboxChannel.WHATSAPP) {
        const payload = (item.payloadJson || {}) as Record<string, unknown>;
        await enqueueOutbox({
          channel: OutboxChannel.SMS,
          recipient: item.recipient,
          template: `${item.template ?? "fallback"}_sms`,
          payload: { ...payload, fallbackFrom: item.id },
        });
        if (typeof payload.email === "string" && payload.email) {
          await enqueueOutbox({
            channel: OutboxChannel.EMAIL,
            recipient: payload.email,
            template: `${item.template ?? "fallback"}_email`,
            payload: { ...payload, fallbackFrom: item.id },
          });
        }
      }

      if (item.channel === OutboxChannel.CRM) {
        const leadId = (item.payloadJson as { leadId?: string })?.leadId;
        if (leadId) {
          await prisma.lead.updateMany({
            where: { id: leadId },
            data: { crmStatus: "FAILED", crmAttempts: nextAttemptNumber },
          });
        }
        await prisma.notification.create({
          data: {
            roleTarget: RoleCode.ADMIN,
            title: "CRM Lead Sync Failure Alert",
            message: `Outbox CRM push failed ${nextAttemptNumber} times for ${item.recipient}. Lead retained safely for retry.`,
            severity: "CRITICAL",
            entityType: "Outbox",
            entityId: item.id,
          },
        });
      }
    }

    const exhausted = nextAttemptNumber >= item.maxAttempts;
    await prisma.outbox.update({
      where: { id: item.id },
      data: {
        status: exhausted ? OutboxStatus.FAILED : OutboxStatus.PENDING,
        attempts: nextAttemptNumber,
        nextAttemptAt: nextRetry,
        lastError: result.error ?? "Delivery failed",
      },
    });

    if (exhausted) failed++;
    else retried++;
  }

  return { processed: pending.length, sent, retried, failed };
}
