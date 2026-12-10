import fs from "fs";
import path from "path";
import cron from "node-cron";
import {
  BookingStatus,
  OutboxChannel,
  PaymentStatus,
  PlotStatus,
  ProjectStage,
  ReservationStatus,
  RoleCode,
  prisma,
} from "@star-promoters/database";
import { env } from "../config/env";
import { writeAuditLog } from "./audit.service";
import { getBusinessRules } from "./businessRules.service";
import { enqueueOutbox, processOutboxBatch } from "./outbox.service";
import { paymentGateway } from "./paymentGateway.service";

/**
 * Job 1: Release expired 15-minute payment blocks (Developer Notes Section 6)
 */
export async function releaseExpiredBlocks(now = new Date()) {
  const expiredPlots = await prisma.plot.findMany({
    where: {
      status: PlotStatus.BLOCKED,
      blockExpiresAt: { lt: now },
    },
  });

  let released = 0;
  for (const plot of expiredPlots) {
    if (plot.blockReservationId) {
      const latestPayment = await prisma.payment.findFirst({
        where: { reservationId: plot.blockReservationId },
        orderBy: { createdAt: "desc" },
      });

      if (latestPayment) {
        const gwCheck = await paymentGateway.checkOrderCaptured(latestPayment.gatewayOrderId);
        if (gwCheck.captured) {
          continue; // Payment actually captured; webhook/reconciliation handles it
        }
      }
    }

    await prisma.$transaction(async (tx) => {
      const updated = await tx.plot.updateMany({
        where: { id: plot.id, status: PlotStatus.BLOCKED, blockExpiresAt: { lt: now } },
        data: {
          status: PlotStatus.AVAILABLE,
          blockExpiresAt: null,
          blockReservationId: null,
          version: { increment: 1 },
          lastSyncedAt: now,
        },
      });
      if (updated.count === 0) return;

      if (plot.blockReservationId) {
        await tx.reservation.updateMany({
          where: { id: plot.blockReservationId, status: ReservationStatus.PENDING_PAYMENT },
          data: { status: ReservationStatus.EXPIRED },
        });
      }

      await tx.inventoryHistory.create({
        data: {
          projectId: plot.projectId,
          plotId: plot.id,
          action: "AUTO_RELEASE_EXPIRED_BLOCK",
          oldStatus: PlotStatus.BLOCKED,
          newStatus: PlotStatus.AVAILABLE,
          reason: "15-minute checkout block expired without confirmed payment",
        },
      });
      released++;
    });

    await writeAuditLog({
      entity: "Plot",
      entityId: plot.id,
      action: "BLOCK_EXPIRED_RELEASED",
      field: "status",
      oldValue: PlotStatus.BLOCKED,
      newValue: PlotStatus.AVAILABLE,
    });
  }

  await prisma.jobRunLog.create({
    data: {
      jobName: "releaseExpiredBlocks",
      status: "OK",
      summary: `Released ${released} expired plot blocks`,
    },
  });

  return { released };
}

/**
 * Job 2: Day-4 Alert for Booked plots without signed Agreement for Sale (FR-RES-09)
 */
export async function sendReservationDay4Alerts(now = new Date()) {
  const rules = await getBusinessRules();
  const threshold = new Date(now.getTime() - rules.reservationReminderDay * 86400000);

  const candidates = await prisma.reservation.findMany({
    where: {
      status: ReservationStatus.BOOKED,
      agreementSignedAt: null,
      day4AlertSentAt: null,
      paidAt: { lte: threshold },
    },
    include: { project: true, plot: true },
  });

  let alerted = 0;
  for (const res of candidates) {
    await prisma.$transaction(async (tx) => {
      await tx.reservation.update({
        where: { id: res.id },
        data: { day4AlertSentAt: now },
      });
      await tx.notification.create({
        data: {
          userId: res.assignedSalesUserId,
          roleTarget: RoleCode.SALES_LEAD,
          title: `Day-4 Agreement Reminder: ${res.ref}`,
          message: `Reservation ${res.ref} (${res.project.name}${res.plot ? ` Plot ${res.plot.plotNo}` : ""}) reaches Day 5 expiry tomorrow without a signed agreement.`,
          severity: "WARNING",
          entityType: "Reservation",
          entityId: res.id,
        },
      });
    });

    await enqueueOutbox({
      channel: OutboxChannel.WHATSAPP,
      recipient: res.buyerMobile,
      template: "reservation_reminder",
      payload: {
        reservationRef: res.ref,
        projectName: res.project.name,
        plotNo: res.plot?.plotNo ?? null,
        validUntil: (res.extendedUntil ?? res.validUntil)?.toISOString(),
        email: res.buyerEmail,
      },
    });
    alerted++;
  }

  return { alerted };
}

/**
 * Job 3: Day-6 Auto Expiry of unpaid/unsigned reservations (FR-RES-08)
 */
export async function expireReservationsPastValidity(now = new Date()) {
  const candidates = await prisma.reservation.findMany({
    where: {
      status: ReservationStatus.BOOKED,
      agreementSignedAt: null,
    },
    include: { project: true, plot: true },
  });

  let expired = 0;
  for (const res of candidates) {
    const deadline = res.extendedUntil ?? res.validUntil;
    if (!deadline || deadline >= now) continue;

    await prisma.$transaction(async (tx) => {
      await tx.reservation.update({
        where: { id: res.id },
        data: { status: ReservationStatus.EXPIRED },
      });

      if (res.plotId) {
        const plotUpdated = await tx.plot.updateMany({
          where: { id: res.plotId, status: PlotStatus.BOOKED },
          data: {
            status: PlotStatus.AVAILABLE,
            version: { increment: 1 },
            lastSyncedAt: now,
          },
        });
        if (plotUpdated.count > 0) {
          await tx.inventoryHistory.create({
            data: {
              projectId: res.projectId,
              plotId: res.plotId,
              action: "RESERVATION_EXPIRED_AUTO_RELEASE",
              oldStatus: PlotStatus.BOOKED,
              newStatus: PlotStatus.AVAILABLE,
              reason: `Reservation ${res.ref} validity expired without signed agreement`,
            },
          });
        }
      }

      await tx.notification.create({
        data: {
          roleTarget: RoleCode.SALES_LEAD,
          title: `Reservation Expired: ${res.ref}`,
          message: `Reservation ${res.ref} expired past validity and plot returned to Available.`,
          severity: "INFO",
          entityType: "Reservation",
          entityId: res.id,
        },
      });
    });

    await enqueueOutbox({
      channel: OutboxChannel.WHATSAPP,
      recipient: res.buyerMobile,
      template: "reservation_expired",
      payload: {
        reservationRef: res.ref,
        projectName: res.project.name,
        plotNo: res.plot?.plotNo ?? null,
        email: res.buyerEmail,
      },
    });

    await writeAuditLog({
      entity: "Reservation",
      entityId: res.id,
      action: "RESERVATION_EXPIRED",
      field: "status",
      oldValue: ReservationStatus.BOOKED,
      newValue: ReservationStatus.EXPIRED,
    });
    expired++;
  }

  return { expired };
}

/**
 * Job 4: Outbox sender
 */
export async function runOutboxJob() {
  return processOutboxBatch(50);
}

/**
 * Job 5: Hourly payment reconciliation (FR-RES-13)
 */
export async function reconcilePayments(now = new Date()) {
  const since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const capturedPayments = await prisma.payment.findMany({
    where: { status: PaymentStatus.CAPTURED, createdAt: { gte: since } },
    include: { reservation: true },
  });

  let mismatches = 0;
  for (const p of capturedPayments) {
    if (!p.reservationId && !p.bookingId) {
      mismatches++;
      await prisma.notification.create({
        data: {
          roleTarget: RoleCode.FINANCE_MANAGER,
          title: "Payment Reconciliation Mismatch",
          message: `Captured payment ${p.gatewayPaymentId || p.gatewayOrderId} has no linked reservation or booking.`,
          severity: "CRITICAL",
          entityType: "Payment",
          entityId: p.id,
        },
      });
      continue;
    }

    if (
      p.reservation &&
      p.reservation.status === ReservationStatus.PENDING_PAYMENT
    ) {
      mismatches++;
      await prisma.notification.create({
        data: {
          roleTarget: RoleCode.FINANCE_MANAGER,
          title: "Unconfirmed Captured Payment Detected",
          message: `Payment ${p.gatewayPaymentId} is captured while Reservation ${p.reservation.ref} is still PENDING_PAYMENT.`,
          severity: "CRITICAL",
          entityType: "Reservation",
          entityId: p.reservation.id,
        },
      });
    } else if (!p.isReconciled) {
      await prisma.payment.update({
        where: { id: p.id },
        data: { isReconciled: true, reconciledAt: now },
      });
    }
  }

  await prisma.jobRunLog.create({
    data: {
      jobName: "reconcilePayments",
      status: mismatches > 0 ? "ALERT" : "OK",
      summary: `Checked ${capturedPayments.length} payments; found ${mismatches} mismatches`,
    },
  });

  return { checked: capturedPayments.length, mismatches };
}

/**
 * Job 6: Inventory freshness check (FR-INV-06: 24 hours)
 */
export async function checkInventoryFreshness(now = new Date()) {
  const rules = await getBusinessRules();
  const cutoff = new Date(now.getTime() - rules.inventoryFreshnessHours * 60 * 60 * 1000);

  const staleProjects = await prisma.project.findMany({
    where: {
      stage: ProjectStage.CURRENT,
      OR: [{ inventoryConfirmedAt: null }, { inventoryConfirmedAt: { lt: cutoff } }],
    },
  });

  for (const proj of staleProjects) {
    const existingAlert = await prisma.notification.findFirst({
      where: {
        entityType: "ProjectFreshness",
        entityId: proj.id,
        createdAt: { gte: new Date(now.getTime() - 12 * 60 * 60 * 1000) },
      },
    });
    if (!existingAlert) {
      await prisma.notification.create({
        data: {
          roleTarget: RoleCode.SALES_LEAD,
          title: `Stale Inventory Paused Reservations: ${proj.name}`,
          message: `Inventory for ${proj.name} has not been confirmed in ${rules.inventoryFreshnessHours} hours. Online Reserve buttons are paused automatically.`,
          severity: "WARNING",
          entityType: "ProjectFreshness",
          entityId: proj.id,
        },
      });
    }
  }

  return { staleCount: staleProjects.length };
}

/**
 * Job 7: Prompt coordinator when zero Available/On Hold/Blocked/Booked plots for 30 days (FR-LIFE-03)
 */
export async function checkReadyProjectsForCompletion(now = new Date()) {
  const currentProjects = await prisma.project.findMany({
    where: { stage: ProjectStage.CURRENT },
  });

  let prompted = 0;
  for (const proj of currentProjects) {
    const openCount = await prisma.plot.count({
      where: {
        projectId: proj.id,
        isActiveInventory: true,
        status: { in: [PlotStatus.AVAILABLE, PlotStatus.ON_HOLD, PlotStatus.BLOCKED, PlotStatus.BOOKED] },
      },
    });

    if (openCount > 0) {
      if (proj.lastZeroStockDetectedAt) {
        await prisma.project.update({
          where: { id: proj.id },
          data: { lastZeroStockDetectedAt: null },
        });
      }
      continue;
    }

    if (!proj.lastZeroStockDetectedAt) {
      await prisma.project.update({
        where: { id: proj.id },
        data: { lastZeroStockDetectedAt: now },
      });
      continue;
    }

    const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);
    if (proj.lastZeroStockDetectedAt <= thirtyDaysAgo && !proj.completedPromptSentAt) {
      await prisma.project.update({
        where: { id: proj.id },
        data: { completedPromptSentAt: now },
      });
      await prisma.notification.create({
        data: {
          roleTarget: RoleCode.PROJECT_COORDINATOR,
          title: `Ready for Completed Stage: ${proj.name}`,
          message: `${proj.name} has had zero unsold or booked plots for 30 days. Upload a recent site photo and submit for Completed stage.`,
          severity: "INFO",
          entityType: "Project",
          entityId: proj.id,
        },
      });
      prompted++;
    }
  }

  return { prompted };
}

/**
 * Job 8: Daily Database Backup manifest record (Developer Notes Section 6)
 */
export async function runDatabaseBackup(now = new Date()) {
  fs.mkdirSync(env.backupDir, { recursive: true });
  const stamp = now.toISOString().replace(/[:.]/g, "-");
  const manifestPath = path.join(env.backupDir, `backup-manifest-${stamp}.json`);
  const counts = {
    projects: await prisma.project.count(),
    plots: await prisma.plot.count(),
    reservations: await prisma.reservation.count(),
    payments: await prisma.payment.count(),
    bookings: await prisma.booking.count(),
    leads: await prisma.lead.count(),
  };
  fs.writeFileSync(manifestPath, JSON.stringify({ createdAtUtc: now.toISOString(), counts }, null, 2));

  await prisma.jobRunLog.create({
    data: {
      jobName: "runDatabaseBackup",
      status: "OK",
      summary: `Backup manifest recorded (${manifestPath})`,
      detailsJson: counts,
    },
  });

  return { manifestPath, counts };
}

/**
 * Job 9 (CRM Post-Booking): Day-7 Balance Advance Reminder for Ready Cash & Bookings
 */
export async function sendBookingDay7BalanceReminders(now = new Date()) {
  const rules = await getBusinessRules();
  const cutoff = new Date(now.getTime() - rules.bookingBalanceReminderDay * 86400000);

  const bookings = await prisma.booking.findMany({
    where: {
      status: BookingStatus.ACTIVE,
      finalPaymentDate: null,
      day7ReminderSentAt: null,
      bookingDate: { lte: cutoff },
    },
    include: { customer: true, project: true, plot: true },
  });

  let reminded = 0;
  for (const b of bookings) {
    await prisma.$transaction(async (tx) => {
      await tx.booking.update({
        where: { id: b.id },
        data: {
          day7ReminderSentAt: now,
          status:
            b.paymentType === "READY_CASH"
              ? BookingStatus.READY_CASH_REMINDER_SENT
              : b.status,
        },
      });
      await tx.notification.create({
        data: {
          userId: b.assignedExecutiveId,
          roleTarget: RoleCode.SALES_EXECUTIVE,
          title: `Day-7 Balance Payment Reminder: ${b.bookingRef}`,
          message: `Send 2nd payment / balance advance reminder to ${b.customer.name} for ${b.project.name} Plot ${b.plot.plotNo}.`,
          severity: "INFO",
          entityType: "Booking",
          entityId: b.id,
        },
      });
    });

    await enqueueOutbox({
      channel: OutboxChannel.WHATSAPP,
      recipient: b.customer.mobile,
      template: "booking_day7_balance_reminder",
      payload: {
        bookingRef: b.bookingRef,
        customerName: b.customer.name,
        projectName: b.project.name,
        plotNo: b.plot.plotNo,
      },
    });
    reminded++;
  }

  return { reminded };
}

export function startScheduledJobs() {
  if (process.env.DISABLE_CRON === "true" || process.env.NODE_ENV === "test") return;

  cron.schedule("* * * * *", async () => {
    await releaseExpiredBlocks().catch((e) => console.error("[CRON releaseExpiredBlocks]", e));
    await runOutboxJob().catch((e) => console.error("[CRON runOutboxJob]", e));
  });

  cron.schedule("*/15 * * * *", async () => {
    await sendReservationDay4Alerts().catch((e) => console.error("[CRON day4]", e));
    await expireReservationsPastValidity().catch((e) => console.error("[CRON expiry]", e));
    await checkInventoryFreshness().catch((e) => console.error("[CRON freshness]", e));
    await sendBookingDay7BalanceReminders().catch((e) => console.error("[CRON day7]", e));
  });

  cron.schedule("0 * * * *", async () => {
    await reconcilePayments().catch((e) => console.error("[CRON reconcile]", e));
  });

  // 09:00 IST = 03:30 UTC
  cron.schedule("30 3 * * *", async () => {
    await checkReadyProjectsForCompletion().catch((e) => console.error("[CRON completedPrompt]", e));
  });

  // 02:00 IST = 20:30 UTC
  cron.schedule("30 20 * * *", async () => {
    await runDatabaseBackup().catch((e) => console.error("[CRON backup]", e));
  });

  console.log("[Scheduler] Background cron jobs registered (UTC aligned to IST triggers).");
}
