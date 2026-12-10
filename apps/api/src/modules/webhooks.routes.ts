import crypto from "crypto";
import { Router } from "express";
import {
  LeadFormType,
  LeadRoute,
  OutboxChannel,
  PaymentStatus,
  PlotStatus,
  ReservationStatus,
  RoleCode,
  prisma,
} from "@star-promoters/database";
import { extractLast10Digits } from "@star-promoters/utils";
import { env } from "../config/env";
import { writeAuditLog } from "../services/audit.service";
import { getBusinessRules } from "../services/businessRules.service";
import { enqueueOutbox } from "../services/outbox.service";
import { paymentGateway } from "../services/paymentGateway.service";
import { AppError, asyncHandler, getRequestIp, sendOk } from "../utils/http";

export const webhooksRouter = Router();

/**
 * Core webhook processor used by POST /api/webhooks/payment (and signed sandbox checkout simulator)
 */
export async function processPaymentWebhook(params: {
  gatewayOrderId: string;
  gatewayPaymentId: string;
  method: string;
  amountPaise: number;
  rawPayload: unknown;
}) {
  const rules = await getBusinessRules();

  // 1. Idempotency: Duplicate webhook with same gatewayPaymentId -> safely ignore
  const existingByPaymentId = await prisma.payment.findUnique({
    where: { gatewayPaymentId: params.gatewayPaymentId },
  });
  if (existingByPaymentId) {
    return { outcome: "DUPLICATE_WEBHOOK_IGNORED", paymentId: existingByPaymentId.id };
  }

  const orderPaymentRow = await prisma.payment.findUnique({
    where: { gatewayOrderId: params.gatewayOrderId },
    include: {
      reservation: {
        include: { project: true, plot: true },
      },
    },
  });

  if (!orderPaymentRow || !orderPaymentRow.reservation) {
    throw new AppError(404, "ORDER_NOT_FOUND", "Gateway order does not match any reservation");
  }

  const reservation = orderPaymentRow.reservation;

  // 2. Edge case: Buyer paid twice for the SAME order (order already has a captured payment!)
  if (orderPaymentRow.status === PaymentStatus.CAPTURED) {
    const refund = await paymentGateway.refundPayment({
      gatewayPaymentId: params.gatewayPaymentId,
      amountPaise: params.amountPaise,
      reason: "Duplicate payment captured for single reservation order",
    });

    await prisma.payment.create({
      data: {
        reservationId: reservation.id,
        gatewayOrderId: `${params.gatewayOrderId}_dup_${Date.now()}`,
        gatewayPaymentId: params.gatewayPaymentId,
        method: params.method,
        amountPaise: BigInt(params.amountPaise),
        status: PaymentStatus.REFUNDED,
        signatureVerified: true,
        rawPayloadJson: params.rawPayload as object,
        refundId: refund.refundId,
        refundStatus: refund.status,
        refundAmountPaise: BigInt(params.amountPaise),
        refundReason: "Duplicate payment automatically refunded",
        refundedAt: new Date(),
      },
    });

    await enqueueOutbox({
      channel: OutboxChannel.WHATSAPP,
      recipient: reservation.buyerMobile,
      template: "duplicate_payment_refunded",
      payload: {
        reservationRef: reservation.ref,
        refundId: refund.refundId,
        email: reservation.buyerEmail,
      },
    });

    return { outcome: "SECOND_PAYMENT_REFUNDED", refundId: refund.refundId };
  }

  const paidAt = new Date();
  const validUntil = new Date(paidAt.getTime() + rules.reservationValidityDays * 86400000);

  // 3. Check plot conflict if PLOT reservation
  if (reservation.type === "PLOT" && reservation.plotId) {
    const outcome = await prisma.$transaction(async (tx) => {
      // Lock plot row for atomic check
      const rows = await tx.$queryRaw<Array<{ id: string; status: string; blockReservationId: string | null }>>`
        SELECT "id", "status", "blockReservationId" FROM "Plot" WHERE "id" = ${reservation.plotId} FOR UPDATE
      `;
      const plot = rows[0];
      if (!plot) {
        throw new AppError(404, "PLOT_NOT_FOUND", "Plot no longer exists");
      }

      const canBook =
        (plot.status === "BLOCKED" && plot.blockReservationId === reservation.id) ||
        plot.status === "AVAILABLE";

      if (!canBook) {
        // Late payment conflict: plot was already claimed by another buyer!
        const refund = await paymentGateway.refundPayment({
          gatewayPaymentId: params.gatewayPaymentId,
          amountPaise: params.amountPaise,
          reason: "Late payment received after plot claimed by another buyer",
        });

        await tx.payment.update({
          where: { id: orderPaymentRow.id },
          data: {
            gatewayPaymentId: params.gatewayPaymentId,
            method: params.method,
            status: PaymentStatus.REFUNDED,
            signatureVerified: true,
            rawPayloadJson: params.rawPayload as object,
            refundId: refund.refundId,
            refundStatus: refund.status,
            refundAmountPaise: BigInt(params.amountPaise),
            refundReason: "Auto-refunded due to late payment plot conflict",
            refundedAt: paidAt,
          },
        });

        await tx.reservation.update({
          where: { id: reservation.id },
          data: { status: ReservationStatus.PAID_CONFLICT },
        });

        await tx.notification.create({
          data: {
            roleTarget: RoleCode.SALES_LEAD,
            title: `Paid Conflict Auto-Refunded: ${reservation.ref}`,
            message: `Late payment for ${reservation.ref} arrived after another buyer booked Plot ${reservation.plot?.plotNo}. Automatic refund ${refund.refundId} issued.`,
            severity: "CRITICAL",
            entityType: "Reservation",
            entityId: reservation.id,
          },
        });

        return { outcome: "PAID_CONFLICT_REFUNDED" as const, refundId: refund.refundId };
      }

      // Normal confirmation path: Plot -> BOOKED, Reservation -> BOOKED, Payment -> CAPTURED
      await tx.plot.update({
        where: { id: plot.id },
        data: {
          status: PlotStatus.BOOKED,
          blockExpiresAt: null,
          blockReservationId: null,
          version: { increment: 1 },
          lastSyncedAt: paidAt,
        },
      });

      await tx.inventoryHistory.create({
        data: {
          projectId: reservation.projectId,
          plotId: plot.id,
          action: "RESERVATION_PAYMENT_CONFIRMED",
          oldStatus: plot.status as PlotStatus,
          newStatus: PlotStatus.BOOKED,
          referenceNo: reservation.ref,
          reason: `Payment ${params.gatewayPaymentId} confirmed via webhook`,
        },
      });

      await tx.reservation.update({
        where: { id: reservation.id },
        data: {
          status: ReservationStatus.BOOKED,
          paidAt,
          validUntil,
        },
      });

      await tx.payment.update({
        where: { id: orderPaymentRow.id },
        data: {
          gatewayPaymentId: params.gatewayPaymentId,
          method: params.method,
          status: PaymentStatus.CAPTURED,
          signatureVerified: true,
          rawPayloadJson: params.rawPayload as object,
          isReconciled: true,
          reconciledAt: paidAt,
        },
      });

      // Ensure Customer record exists for CRM integration
      const customer = await tx.customer.upsert({
        where: { mobile: reservation.buyerMobile },
        update: {
          name: reservation.buyerName,
          email: reservation.buyerEmail,
          city: reservation.buyerCity,
          country: reservation.buyerCountry,
          nri: reservation.nri,
        },
        create: {
          name: reservation.buyerName,
          mobile: reservation.buyerMobile,
          email: reservation.buyerEmail,
          city: reservation.buyerCity,
          country: reservation.buyerCountry,
          nri: reservation.nri,
          assignedExecutiveId: reservation.assignedSalesUserId,
          primaryLeadId: reservation.leadId ?? null,
        },
      });

      await tx.reservation.update({
        where: { id: reservation.id },
        data: { customerId: customer.id },
      });

      if (reservation.leadId) {
        await tx.lead.update({
          where: { id: reservation.leadId },
          data: { stage: "BOOKED", lastActivityAt: paidAt },
        });
        await tx.leadEvent.create({
          data: {
            leadId: reservation.leadId,
            event: "RESERVATION_PAID",
            detail: `₹10,000 paid (${reservation.ref}) via ${params.method}`,
          },
        });
      }

      return { outcome: "BOOKED" as const };
    });

    if (outcome.outcome === "PAID_CONFLICT_REFUNDED") {
      await enqueueOutbox({
        channel: OutboxChannel.WHATSAPP,
        recipient: reservation.buyerMobile,
        template: "reservation_conflict_apology",
        payload: {
          reservationRef: reservation.ref,
          refundId: outcome.refundId,
          email: reservation.buyerEmail,
          message: "We apologize — another buyer completed payment before yours arrived. Full refund initiated automatically.",
        },
      });
      await writeAuditLog({
        entity: "Reservation",
        entityId: reservation.id,
        action: "PAID_CONFLICT_AUTO_REFUNDED",
        newValue: outcome,
      });
      return outcome;
    }
  } else {
    // LAUNCH reservation confirmation (queue order = paidAt)
    await prisma.$transaction(async (tx) => {
      await tx.reservation.update({
        where: { id: reservation.id },
        data: {
          status: ReservationStatus.BOOKED,
          paidAt,
          queueOrderAt: paidAt,
        },
      });
      await tx.payment.update({
        where: { id: orderPaymentRow.id },
        data: {
          gatewayPaymentId: params.gatewayPaymentId,
          method: params.method,
          status: PaymentStatus.CAPTURED,
          signatureVerified: true,
          rawPayloadJson: params.rawPayload as object,
        },
      });
    });
  }

  // Queue WhatsApp + Email receipts + CRM Outbox
  await enqueueOutbox({
    channel: OutboxChannel.WHATSAPP,
    recipient: reservation.buyerMobile,
    template: "reservation_receipt",
    payload: {
      reservationRef: reservation.ref,
      projectName: reservation.project.name,
      plotNo: reservation.plot?.plotNo ?? null,
      amountPaise: params.amountPaise,
      validUntil: validUntil.toISOString(),
      salesPhone: "75027 51555",
      email: reservation.buyerEmail,
    },
  });

  await enqueueOutbox({
    channel: OutboxChannel.EMAIL,
    recipient: reservation.buyerEmail,
    template: "reservation_receipt_email",
    payload: {
      reservationRef: reservation.ref,
      projectName: reservation.project.name,
      plotNo: reservation.plot?.plotNo ?? null,
      amountPaise: params.amountPaise,
      validUntil: validUntil.toISOString(),
    },
  });

  await enqueueOutbox({
    channel: OutboxChannel.CRM,
    recipient: "crm-pipeline",
    template: "reservation_confirmed",
    payload: {
      leadId: reservation.leadId,
      reservationId: reservation.id,
      reservationRef: reservation.ref,
      status: "BOOKED",
    },
  });

  await writeAuditLog({
    entity: "Reservation",
    entityId: reservation.id,
    action: "PAYMENT_CONFIRMED_WEBHOOK",
    newValue: {
      gatewayPaymentId: params.gatewayPaymentId,
      method: params.method,
    },
  });

  return { outcome: "BOOKED", reservationRef: reservation.ref };
}

/**
 * POST /api/webhooks/payment
 * Strictly validates HMAC signature before mutating database
 */
webhooksRouter.post(
  "/payment",
  asyncHandler(async (req, res) => {
    const sig = req.headers["x-gateway-signature"] as string | undefined;
    const rawBody = (req as { rawBody?: string }).rawBody || JSON.stringify(req.body);

    if (!paymentGateway.verifyWebhookSignature(rawBody, sig)) {
      await writeAuditLog({
        entity: "PaymentWebhook",
        entityId: "unsigned",
        action: "WEBHOOK_SIGNATURE_REJECTED",
        ip: getRequestIp(req),
      });
      throw new AppError(401, "INVALID_SIGNATURE", "Invalid payment webhook signature");
    }

    const { gatewayOrderId, gatewayPaymentId, method, amountPaise } = req.body as {
      gatewayOrderId: string;
      gatewayPaymentId: string;
      method?: string;
      amountPaise?: number;
    };

    if (!gatewayOrderId || !gatewayPaymentId) {
      throw new AppError(400, "INVALID_WEBHOOK_PAYLOAD", "Missing order or payment ID");
    }

    const result = await processPaymentWebhook({
      gatewayOrderId,
      gatewayPaymentId,
      method: method || "UPI_QR",
      amountPaise: amountPaise ?? 1000000,
      rawPayload: req.body,
    });

    return sendOk(res, result);
  })
);

/**
 * POST /api/webhooks/sandbox-checkout/complete
 * Dev/Staging sandbox payment simulator: constructs a genuinely signed webhook call
 * so browser checkout tests the authentic server-side webhook flow (never bypassing webhook verification!)
 */
webhooksRouter.post(
  "/sandbox-checkout/complete",
  asyncHandler(async (req, res) => {
    if (env.paymentGatewayProvider !== "sandbox") {
      throw new AppError(403, "SANDBOX_DISABLED", "Sandbox checkout simulator is disabled in live gateway mode");
    }

    const { gatewayOrderId, method, simulatePaymentId } = req.body as {
      gatewayOrderId: string;
      method?: string;
      simulatePaymentId?: string;
    };
    if (!gatewayOrderId) {
      throw new AppError(400, "MISSING_ORDER_ID", "gatewayOrderId is required");
    }

    const gatewayPaymentId =
      simulatePaymentId || `pay_sandbox_${Date.now()}_${crypto.randomBytes(3).toString("hex")}`;

    const payload = {
      gatewayOrderId,
      gatewayPaymentId,
      method: method || "UPI_QR",
      amountPaise: 1000000,
    };

    const rawBody = JSON.stringify(payload);
    const sig = paymentGateway.signWebhookPayload(rawBody);
    if (!paymentGateway.verifyWebhookSignature(rawBody, sig)) {
      throw new AppError(500, "SIGNATURE_ERROR", "Signature self-check failed");
    }

    const result = await processPaymentWebhook({
      ...payload,
      rawPayload: payload,
    });

    return sendOk(res, { ...result, gatewayPaymentId });
  })
);

/**
 * GET /api/webhooks/whatsapp (Meta verification handshake)
 */
webhooksRouter.get("/whatsapp", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === env.whatsappVerifyToken) {
    return res.status(200).send(challenge);
  }
  return res.status(403).send("Verification token mismatch");
});

/**
 * POST /api/webhooks/whatsapp
 * Receives Meta WhatsApp Q&A flow answers or partial drop-offs (PRD Section 19 FR-WA)
 */
webhooksRouter.post(
  "/whatsapp",
  asyncHandler(async (req, res) => {
    const body = req.body as {
      mobile: string;
      whatsappName?: string;
      firstMessageText?: string;
      customerType: "new" | "existing";
      lookingFor?: string;
      budgetBand?: string;
      preferredLocation?: string;
      timeline?: string;
      existingCustomerMessage?: string;
      isPartial?: boolean;
    };

    if (!body.mobile) {
      throw new AppError(400, "MISSING_MOBILE", "WhatsApp mobile number is required");
    }

    const mobileLast10 = extractLast10Digits(body.mobile);
    // Extract (web-{slug}) code from first message
    const slugMatch = body.firstMessageText?.match(/\(web-([a-z0-9-]+)\)/i);
    const sourceCode = slugMatch ? `web-${slugMatch[1]}` : "direct";

    let matchedProject = null;
    if (slugMatch && !["home", "contact", "projects", "about"].includes(slugMatch[1])) {
      matchedProject = await prisma.project.findUnique({ where: { slug: slugMatch[1] } });
    }

    const route = body.customerType === "existing" ? LeadRoute.CUSTOMER_CARE : LeadRoute.SALES;
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);

    const existing = await prisma.lead.findFirst({
      where: {
        mobileLast10,
        createdAt: { gte: thirtyDaysAgo },
      },
      orderBy: { createdAt: "desc" },
    });

    const summaryNote = [
      body.lookingFor ? `Looking for: ${body.lookingFor}` : null,
      body.budgetBand ? `Budget: ${body.budgetBand}` : null,
      body.preferredLocation ? `Location: ${body.preferredLocation}` : null,
      body.timeline ? `Timeline: ${body.timeline}` : null,
      body.existingCustomerMessage ? `Support query: ${body.existingCustomerMessage}` : null,
    ]
      .filter(Boolean)
      .join(" | ");

    let lead;
    if (existing) {
      lead = await prisma.lead.update({
        where: { id: existing.id },
        data: {
          route,
          projectId: matchedProject?.id ?? existing.projectId,
          lookingFor: body.lookingFor ?? existing.lookingFor,
          budgetBand: body.budgetBand ?? existing.budgetBand,
          preferredLocation: body.preferredLocation ?? existing.preferredLocation,
          timeline: body.timeline ?? existing.timeline,
          isPartial: Boolean(body.isPartial),
          message: summaryNote ? `${existing.message || ""}\n[WhatsApp] ${summaryNote}`.trim() : existing.message,
          lastActivityAt: new Date(),
        },
      });
      await prisma.leadEvent.create({
        data: {
          leadId: lead.id,
          event: body.isPartial ? "WHATSAPP_PARTIAL_UPDATED" : "WHATSAPP_FLOW_UPDATED",
          detail: `Source: ${sourceCode} | Route: ${route}`,
        },
      });
    } else {
      lead = await prisma.lead.create({
        data: {
          formType: LeadFormType.WHATSAPP_FLOW,
          projectId: matchedProject?.id ?? null,
          name: body.whatsappName || `WhatsApp Lead (${mobileLast10})`,
          mobile: body.mobile,
          mobileLast10,
          lookingFor: body.lookingFor ?? null,
          budgetBand: body.budgetBand ?? null,
          preferredLocation: body.preferredLocation ?? null,
          timeline: body.timeline ?? null,
          message: summaryNote || null,
          route,
          stage: "NEW",
          source: sourceCode,
          isPartial: Boolean(body.isPartial),
          crmStatus: "SENT",
        },
      });
      await prisma.leadEvent.create({
        data: {
          leadId: lead.id,
          event: body.isPartial ? "WHATSAPP_PARTIAL_CREATED" : "WHATSAPP_FLOW_COMPLETED",
          detail: `Source: ${sourceCode} | Route: ${route}`,
        },
      });
    }

    return sendOk(res, { lead, route, sourceCode }, existing ? 200 : 201);
  })
);

/**
 * POST /api/webhooks/cms-revalidate
 * Future CMS publish & inventory change hook contract (Phase 2 integration readiness)
 */
webhooksRouter.post(
  "/cms-revalidate",
  asyncHandler(async (req, res) => {
    const { projectSlug, reason } = req.body as { projectSlug?: string; reason?: string };
    await writeAuditLog({
      entity: "IntegrationHook",
      entityId: projectSlug || "all",
      action: "CMS_REVALIDATE_RECEIVED",
      newValue: { projectSlug, reason },
      ip: getRequestIp(req),
    });
    return sendOk(res, { revalidated: true, projectSlug: projectSlug ?? null, timestampUtc: new Date().toISOString() });
  })
);
