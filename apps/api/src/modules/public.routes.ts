import crypto from "crypto";
import { Router } from "express";
import jwt from "jsonwebtoken";
import PDFDocument from "pdfkit";
import {
  ApprovalStatus,
  OutboxChannel,
  PaymentStatus,
  PlotStatus,
  Prisma,
  ProjectStage,
  PublishState,
  ReservationStatus,
  ReservationType,
  SiteVisitStatus,
  prisma,
} from "@star-promoters/database";
import {
  extractLast10Digits,
  generateReferenceCode,
  maskEmail,
  maskMobile,
} from "@star-promoters/utils";
import {
  createLeadSchema,
  createReservationSchema,
  otpSendSchema,
  otpVerifySchema,
} from "@star-promoters/validation";
import { env } from "../config/env";
import { leadPostLimiter, otpSendLimiter, reservationLimiter } from "../middleware/rateLimit";
import { writeAuditLog } from "../services/audit.service";
import { getBusinessRules } from "../services/businessRules.service";
import { enqueueOutbox } from "../services/outbox.service";
import { paymentGateway } from "../services/paymentGateway.service";
import { generateReservationReceiptPdf } from "../services/receipt.service";
import { AppError, asyncHandler, getRequestIp, sendOk } from "../utils/http";

export const publicRouter = Router();

function isProjectInventoryStale(confirmedAt: Date | null, freshnessHours: number): boolean {
  if (!confirmedAt) return true;
  return Date.now() - confirmedAt.getTime() > freshnessHours * 60 * 60 * 1000;
}

/**
 * GET /api/settings/public
 */
publicRouter.get(
  "/settings/public",
  asyncHandler(async (_req, res) => {
    const settings = await prisma.siteSetting.findMany({
      where: {
        key: { in: ["company_facts", "homepage_stats", "seo_config"] },
      },
    });
    const map: Record<string, unknown> = {};
    for (const s of settings) {
      map[s.key] = s.valueJson;
    }
    return sendOk(res, {
      companyFacts: map.company_facts ?? {},
      homepageStats: map.homepage_stats ?? { items: [] },
      seoConfig: map.seo_config ?? { allowIndexing: false },
      gatewayEnabled: paymentGateway.isEnabled(),
    });
  })
);

/**
 * GET /api/team/public
 */
publicRouter.get(
  "/team/public",
  asyncHandler(async (_req, res) => {
    const members = await prisma.teamMember.findMany({
      where: { active: true },
      orderBy: [{ group: "asc" }, { displayOrder: "asc" }],
    });
    return sendOk(res, { members });
  })
);

/**
 * GET /api/media
 */
publicRouter.get(
  "/media",
  asyncHandler(async (req, res) => {
    const project = typeof req.query.project === "string" ? req.query.project : undefined;
    const category = typeof req.query.category === "string" ? req.query.category : undefined;
    const tag = typeof req.query.tag === "string" ? req.query.tag : undefined;

    const where: Prisma.MediaItemWhereInput = { published: true };
    if (project && project !== "ALL") where.projectId = project;
    if (category && category !== "All") where.category = category;
    if (tag) where.tags = { has: tag };

    const items = await prisma.mediaItem.findMany({
      where,
      include: { project: { select: { id: true, name: true, slug: true, area: true } } },
      orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    });

    const safeItems = items.filter((item) =>
      item.category === "Customer Stories" ? Boolean(item.consentId) : true
    );

    return sendOk(res, { items: safeItems });
  })
);

/**
 * GET /api/terms/active
 */
publicRouter.get(
  "/terms/active",
  asyncHandler(async (_req, res) => {
    const terms = await prisma.termsVersion.findFirst({
      where: { isActive: true },
      orderBy: { effectiveFrom: "desc" },
    });
    return sendOk(res, { terms });
  })
);

/**
 * GET /api/legal-register
 */
publicRouter.get(
  "/legal-register",
  asyncHandler(async (_req, res) => {
    const projects = await prisma.project.findMany({
      where: {
        publishState: PublishState.PUBLISHED,
        stage: { in: [ProjectStage.CURRENT, ProjectStage.COMPLETED, ProjectStage.UPCOMING] },
      },
      select: {
        id: true,
        slug: true,
        name: true,
        area: true,
        city: true,
        stage: true,
        approvalStatus: true,
        dtcpNo: true,
        reraNo: true,
        reraVerifiedAt: true,
      },
      orderBy: [{ stage: "asc" }, { name: "asc" }],
    });
    return sendOk(res, { projects });
  })
);

/**
 * GET /api/documents/sample/:fileName
 * Generates clean downloadable PDF documents for approved public brochures/layouts/certificates
 */
publicRouter.get(
  "/documents/sample/:fileName",
  asyncHandler(async (req, res) => {
    const fileName = String(req.params.fileName || "document.pdf").replace(/[^a-zA-Z0-9._-]/g, "");
    const title = fileName.replace(/\.pdf$/i, "").replace(/-/g, " ").toUpperCase();

    const doc = new PDFDocument({ size: "A4", margin: 48 });
    const chunks: Buffer[] = [];
    doc.on("data", (c: Buffer) => chunks.push(c));

    await new Promise<void>((resolve) => {
      doc.on("end", () => resolve());
      doc.rect(0, 0, doc.page.width, 90).fill("#0F2C4F");
      doc.fillColor("#B8923D").fontSize(11).text("STAR PROMOTERS PUBLIC DOCUMENT", 48, 24);
      doc.fillColor("#FFFFFF").fontSize(18).text(title, 48, 44);
      doc.fillColor("#2D3748").fontSize(11).text(
        "Star Promoters and Town City Developers Pvt. Ltd.\nPothanur, Chettipalayam Road, Coimbatore | Phone: 75027 51555\n\nApproved Public Document Summary (Development Environment Sample). Replace with promoter-signed PDF asset in production CMS.",
        48,
        125,
        { width: doc.page.width - 96, lineGap: 6 }
      );
      doc.end();
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${fileName}"`);
    res.send(Buffer.concat(chunks));
  })
);

/**
 * GET /api/projects
 */
publicRouter.get(
  "/projects",
  asyncHandler(async (req, res) => {
    const stageParam = typeof req.query.stage === "string" ? req.query.stage.toUpperCase() : undefined;
    const areaParam = typeof req.query.area === "string" ? req.query.area.trim() : undefined;
    const featuredParam = req.query.featured === "true";

    const where: Prisma.ProjectWhereInput = {
      publishState: PublishState.PUBLISHED,
      stage: { not: ProjectStage.ARCHIVED },
    };

    if (stageParam && ["CURRENT", "UPCOMING", "COMPLETED", "COMING_SOON"].includes(stageParam)) {
      where.stage = stageParam as ProjectStage;
    }
    if (areaParam && areaParam !== "All") {
      where.area = { equals: areaParam, mode: "insensitive" };
    }
    if (featuredParam) {
      where.featuredHome = true;
      where.stage = ProjectStage.CURRENT;
    }

    const projects = await prisma.project.findMany({
      where,
      include: {
        plots: {
          where: { isActiveInventory: true },
          select: { status: true },
        },
      },
      orderBy: [{ featuredHome: "desc" }, { updatedAt: "desc" }],
    });

    const coverIds = projects.map((p) => p.coverMediaId).filter((id): id is string => Boolean(id));
    const coverMap = new Map(
      (await prisma.mediaItem.findMany({ where: { id: { in: coverIds } } })).map((m) => [m.id, m])
    );

    const comingSoonAreas: string[] = [];
    const formatted = [];

    for (const p of projects) {
      if (p.stage === ProjectStage.COMING_SOON || p.approvalStatus === ApprovalStatus.NOT_APPLIED) {
        if (!comingSoonAreas.includes(p.area)) {
          comingSoonAreas.push(p.area);
        }
        continue;
      }

      const availableCount = p.plots.filter((pl) => pl.status === PlotStatus.AVAILABLE).length;
      const bookedCount = p.plots.filter((pl) => pl.status === PlotStatus.BOOKED).length;
      const soldCount = p.plots.filter((pl) => pl.status === PlotStatus.SOLD).length;
      const cover = p.coverMediaId ? coverMap.get(p.coverMediaId) : null;

      formatted.push({
        id: p.id,
        slug: p.slug,
        name: p.name,
        phaseName: p.phaseName,
        stage: p.stage,
        type: p.type,
        constructionStage: p.constructionStage,
        area: p.area,
        city: p.city,
        approvalStatus: p.approvalStatus,
        dtcpNo: p.dtcpNo,
        reraNo: p.reraNo,
        expectedLaunchMonth: p.expectedLaunchMonth,
        yearSoldOut: p.yearSoldOut,
        homesBuilt: p.homesBuilt,
        totalPlots: p.totalPlots,
        featuredHome: p.featuredHome,
        launchReservationEnabled:
          p.stage === ProjectStage.UPCOMING &&
          p.approvalStatus === ApprovalStatus.RERA_REGISTERED &&
          p.launchReservationEnabled,
        priceHeadline: p.stage === ProjectStage.CURRENT ? p.priceHeadline : null,
        pricePerCentFromPaise: p.stage === ProjectStage.CURRENT ? p.pricePerCentFromPaise : null,
        pricePerCentToPaise: p.stage === ProjectStage.CURRENT ? p.pricePerCentToPaise : null,
        highlights: p.highlights.slice(0, 3),
        coverMedia: cover
          ? { url: cover.url, altText: cover.altText, kind: cover.kind, caption: cover.caption }
          : null,
        counts:
          p.stage === ProjectStage.CURRENT
            ? { available: availableCount, booked: bookedCount, sold: soldCount, total: p.plots.length }
            : null,
      });
    }

    return sendOk(res, {
      projects: formatted,
      comingSoonAreas,
      comingSoonBanner:
        comingSoonAreas.length > 0
          ? `New layouts coming soon in ${comingSoonAreas.join(", ")}`
          : null,
    });
  })
);

/**
 * GET /api/projects/:slug
 */
publicRouter.get(
  "/projects/:slug",
  asyncHandler(async (req, res) => {
    const slug = String(req.params.slug);
    const project = await prisma.project.findUnique({
      where: { slug },
      include: {
        places: { orderBy: [{ category: "asc" }, { displayOrder: "asc" }] },
        documents: { where: { isPublic: true, showOnSite: true }, orderBy: { category: "asc" } },
        mediaItems: { where: { published: true }, orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }] },
      },
    });

    if (!project || project.publishState !== PublishState.PUBLISHED) {
      throw new AppError(404, "PROJECT_NOT_FOUND", "Project not found");
    }

    if (project.stage === ProjectStage.COMING_SOON || project.approvalStatus === ApprovalStatus.NOT_APPLIED) {
      throw new AppError(404, "PROJECT_NOT_FOUND", "Project details are not yet available");
    }

    if (project.stage === ProjectStage.ARCHIVED) {
      return sendOk(res, {
        project: {
          id: project.id,
          slug: project.slug,
          name: project.name,
          area: project.area,
          city: project.city,
          stage: project.stage,
          archived: true,
          message: "This project is no longer listed for sale.",
        },
      });
    }

    const coverMedia = project.coverMediaId
      ? await prisma.mediaItem.findUnique({ where: { id: project.coverMediaId } })
      : null;
    const snapshotVideo = project.snapshotVideoMediaId
      ? await prisma.mediaItem.findUnique({ where: { id: project.snapshotVideoMediaId } })
      : null;

    const isCurrent = project.stage === ProjectStage.CURRENT;
    const isUpcoming = project.stage === ProjectStage.UPCOMING;
    const isCompleted = project.stage === ProjectStage.COMPLETED;

    const isStale = isProjectInventoryStale(
      project.inventoryConfirmedAt,
      project.inventoryFreshnessHours
    );

    const activePlots = isCurrent
      ? await prisma.plot.findMany({
          where: { projectId: project.id, isActiveInventory: true },
        })
      : [];

    const counts = isCurrent
      ? {
          available: activePlots.filter((p) => p.status === PlotStatus.AVAILABLE).length,
          blocked: activePlots.filter((p) => p.status === PlotStatus.BLOCKED).length,
          onHold: activePlots.filter((p) => p.status === PlotStatus.ON_HOLD).length,
          booked: activePlots.filter((p) => p.status === PlotStatus.BOOKED).length,
          sold: activePlots.filter((p) => p.status === PlotStatus.SOLD).length,
          total: activePlots.length,
        }
      : null;

    return sendOk(res, {
      project: {
        id: project.id,
        slug: project.slug,
        name: project.name,
        promoterName: project.promoterName,
        phaseName: project.phaseName,
        stage: project.stage,
        type: project.type,
        constructionStage: project.constructionStage,
        expectedCompletion: project.expectedCompletion,
        area: project.area,
        city: project.city,
        address: project.address,
        mapLat: project.mapLat,
        mapLng: project.mapLng,
        mapPinUrl: project.mapPinUrl,
        directionsNote: project.directionsNote,
        approvalStatus: project.approvalStatus,
        dtcpNo: project.dtcpNo,
        reraNo: project.reraNo,
        expectedLaunchMonth: isUpcoming ? project.expectedLaunchMonth : null,
        yearSoldOut: isCompleted ? project.yearSoldOut : null,
        totalPlots: project.totalPlots,
        landAreaText: project.landAreaText,
        homesBuilt: project.homesBuilt,
        highlights: project.highlights.slice(0, 3),
        coverMedia,
        snapshotVideo: isCurrent ? snapshotVideo : null,
        snapshotPhotos: isCurrent
          ? project.mediaItems.filter((m) => m.type === "PHOTO" && m.tags.includes("snapshot")).slice(0, 10)
          : [],
        priceHeadline: isCurrent ? project.priceHeadline : null,
        pricePerCentFromPaise: isCurrent ? project.pricePerCentFromPaise : null,
        pricePerCentToPaise: isCurrent ? project.pricePerCentToPaise : null,
        rateEffectiveDate: isCurrent ? project.rateEffectiveDate : null,
        inclusionsText: isCurrent ? project.inclusionsText : null,
        extrasText: isCurrent ? project.extrasText : null,
        configurationPricesJson: isCurrent ? project.configurationPricesJson : null,
        emiEnabled: isCurrent ? project.emiEnabled : false,
        emiDefaultsJson: isCurrent ? project.emiDefaultsJson : null,
        emiEstimateNote: isCurrent ? project.emiEstimateNote : null,
        launchReservationEnabled:
          isUpcoming &&
          project.approvalStatus === ApprovalStatus.RERA_REGISTERED &&
          project.launchReservationEnabled,
        inventoryConfirmedAt: isCurrent ? project.inventoryConfirmedAt : null,
        inventoryIsStale: isCurrent ? isStale : false,
        gatewayEnabled: paymentGateway.isEnabled(),
        counts,
        places: isCurrent ? project.places : [],
        documents: project.documents,
        gallery: project.mediaItems,
        buyerActionSettings: project.buyerActionSettingsJson,
        seoTitle: project.seoTitle,
        seoDescription: project.seoDescription,
      },
    });
  })
);

/**
 * GET /api/projects/:slug/plots
 */
publicRouter.get(
  "/projects/:slug/plots",
  asyncHandler(async (req, res) => {
    const slug = String(req.params.slug);
    const project = await prisma.project.findUnique({ where: { slug } });
    if (!project || project.publishState !== PublishState.PUBLISHED || project.stage !== ProjectStage.CURRENT) {
      throw new AppError(404, "INVENTORY_UNAVAILABLE", "Live inventory is available only for published Current projects");
    }

    const statusFilter = typeof req.query.status === "string" ? req.query.status.toUpperCase() : undefined;
    const facingFilter = typeof req.query.facing === "string" ? req.query.facing.toUpperCase() : undefined;
    const minCents = req.query.min_cents ? Number(req.query.min_cents) : undefined;
    const maxCents = req.query.max_cents ? Number(req.query.max_cents) : undefined;
    const search = typeof req.query.search === "string" ? req.query.search.trim().toLowerCase() : undefined;

    const allActivePlots = await prisma.plot.findMany({
      where: { projectId: project.id, isActiveInventory: true },
    });

    allActivePlots.sort((a, b) =>
      a.plotNo.localeCompare(b.plotNo, undefined, { numeric: true, sensitivity: "base" })
    );

    const counts = {
      available: allActivePlots.filter((p) => p.status === PlotStatus.AVAILABLE).length,
      blocked: allActivePlots.filter((p) => p.status === PlotStatus.BLOCKED).length,
      onHold: allActivePlots.filter((p) => p.status === PlotStatus.ON_HOLD).length,
      booked: allActivePlots.filter((p) => p.status === PlotStatus.BOOKED).length,
      sold: allActivePlots.filter((p) => p.status === PlotStatus.SOLD).length,
      total: allActivePlots.length,
    };

    const filtered = allActivePlots.filter((p) => {
      if (statusFilter && statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (facingFilter && facingFilter !== "ALL" && p.facing !== facingFilter) return false;
      const cents = Number(p.sizeCents);
      if (minCents && !Number.isNaN(minCents) && cents < minCents) return false;
      if (maxCents && !Number.isNaN(maxCents) && cents > maxCents) return false;
      if (search && !p.plotNo.toLowerCase().includes(search)) return false;
      return true;
    });

    const isStale = isProjectInventoryStale(
      project.inventoryConfirmedAt,
      project.inventoryFreshnessHours
    );

    res.setHeader("Cache-Control", "public, max-age=15");
    return sendOk(res, {
      projectId: project.id,
      projectSlug: project.slug,
      inventoryConfirmedAt: project.inventoryConfirmedAt,
      isStale,
      gatewayEnabled: paymentGateway.isEnabled(),
      counts,
      plots: filtered.map((p) => ({
        id: p.id,
        projectId: p.projectId,
        plotNo: p.plotNo,
        phase: p.phase,
        unitCategory: p.unitCategory,
        pricingUnit: p.pricingUnit,
        sizeCents: Number(p.sizeCents),
        sizeSqft: Number(p.sizeSqft),
        facing: p.facing,
        roadWidthFt: p.roadWidthFt,
        floor: p.floor,
        block: p.block,
        corner: p.corner,
        pricePerCentPaise: Number(p.pricePerCentPaise),
        totalPricePaise: Number(p.totalPricePaise),
        status: p.status,
        isComposite: p.isComposite,
        geometryJson: p.geometryJson,
        blockExpiresAt: p.blockExpiresAt,
        lastSyncedAt: p.lastSyncedAt,
      })),
    });
  })
);

/**
 * POST /api/otp/send
 */
publicRouter.post(
  "/otp/send",
  otpSendLimiter,
  asyncHandler(async (req, res) => {
    const parsed = otpSendSchema.parse(req.body);
    const mobileLast10 = extractLast10Digits(parsed.mobile);
    const code = String(Math.floor(100000 + Math.random() * 900000));
    const codeHash = crypto.createHash("sha256").update(`${mobileLast10}:${code}`).digest("hex");

    const challenge = await prisma.otpChallenge.create({
      data: {
        mobile: parsed.mobile,
        purpose: parsed.purpose,
        codeHash,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000),
        ipAddress: getRequestIp(req),
      },
    });

    await enqueueOutbox({
      channel: OutboxChannel.SMS,
      recipient: parsed.mobile,
      template: "sms_otp_verification",
      payload: {
        purpose: parsed.purpose,
        expiresInMinutes: 5,
        maskedCode: "***" + code.slice(-2),
      },
    });

    return sendOk(res, {
      challengeId: challenge.id,
      expiresInSeconds: 300,
      message: "6-digit OTP sent to your mobile number.",
      devPreviewOtp: env.nodeEnv !== "production" ? code : undefined,
    });
  })
);

/**
 * POST /api/otp/verify
 */
publicRouter.post(
  "/otp/verify",
  asyncHandler(async (req, res) => {
    const parsed = otpVerifySchema.parse(req.body);
    const mobileLast10 = extractLast10Digits(parsed.mobile);

    const challenge = await prisma.otpChallenge.findFirst({
      where: {
        mobile: parsed.mobile,
        purpose: parsed.purpose,
        verifiedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });

    if (!challenge) {
      throw new AppError(400, "OTP_EXPIRED_OR_MISSING", "No active OTP challenge found. Request a new OTP.");
    }

    if (challenge.attempts >= 3) {
      throw new AppError(400, "OTP_MAX_ATTEMPTS", "Maximum 3 OTP attempts exceeded. Please request a new code.");
    }

    const submittedHash = crypto
      .createHash("sha256")
      .update(`${mobileLast10}:${parsed.code.trim()}`)
      .digest("hex");

    if (submittedHash !== challenge.codeHash) {
      await prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      throw new AppError(400, "OTP_INVALID", "Incorrect OTP code.");
    }

    const tokenJti = crypto.randomUUID();
    await prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { verifiedAt: new Date(), tokenJti },
    });

    const otpToken = jwt.sign(
      { mobileLast10, purpose: parsed.purpose, jti: tokenJti },
      env.otpSigningSecret,
      { expiresIn: "15m" }
    );

    return sendOk(res, {
      verified: true,
      otpToken,
      expiresInSeconds: 900,
    });
  })
);

/**
 * POST /api/reservations
 */
publicRouter.post(
  "/reservations",
  reservationLimiter,
  asyncHandler(async (req, res) => {
    const parsed = createReservationSchema.parse(req.body);
    const ip = getRequestIp(req);

    let otpPayload: { mobileLast10: string; purpose: string; jti: string };
    try {
      otpPayload = jwt.verify(parsed.otpToken, env.otpSigningSecret) as {
        mobileLast10: string;
        purpose: string;
        jti: string;
      };
    } catch {
      throw new AppError(401, "OTP_TOKEN_INVALID", "Mobile OTP verification expired. Verify your mobile again.");
    }

    const mobileLast10 = extractLast10Digits(parsed.buyerMobile);
    if (otpPayload.mobileLast10 !== mobileLast10) {
      throw new AppError(403, "OTP_MOBILE_MISMATCH", "Verified mobile number does not match buyer mobile");
    }

    if (!paymentGateway.isEnabled()) {
      throw new AppError(
        503,
        "GATEWAY_UNAVAILABLE",
        "Online reservation is temporarily unavailable. Please call 75027 51555."
      );
    }

    const rules = await getBusinessRules();

    const activeBlocksCount = await prisma.reservation.count({
      where: {
        buyerMobile: parsed.buyerMobile,
        status: ReservationStatus.PENDING_PAYMENT,
        createdAt: { gte: new Date(Date.now() - rules.blockDurationMinutes * 60 * 1000) },
      },
    });
    if (activeBlocksCount >= rules.maxActiveBlocksPerMobile) {
      throw new AppError(
        429,
        "MAX_ACTIVE_BLOCKS",
        `Maximum ${rules.maxActiveBlocksPerMobile} concurrent reservation holds allowed per mobile number.`
      );
    }

    const project = await prisma.project.findUnique({ where: { id: parsed.projectId } });
    if (!project || project.publishState !== PublishState.PUBLISHED) {
      throw new AppError(404, "PROJECT_NOT_FOUND", "Project not found");
    }

    const terms = await prisma.termsVersion.findUnique({ where: { id: parsed.termsVersionId } });
    if (!terms) {
      throw new AppError(400, "INVALID_TERMS", "Invalid reservation terms version");
    }

    if (parsed.type === "LAUNCH") {
      if (
        project.stage !== ProjectStage.UPCOMING ||
        project.approvalStatus !== ApprovalStatus.RERA_REGISTERED ||
        !project.launchReservationEnabled
      ) {
        throw new AppError(
          400,
          "LAUNCH_RESERVATION_DISABLED",
          "Priority Launch Reservation is only enabled for RERA-registered Upcoming projects"
        );
      }
    } else {
      if (project.stage !== ProjectStage.CURRENT || !parsed.plotId) {
        throw new AppError(400, "PLOT_REQUIRED", "A valid plot must be selected for a Current project reservation");
      }
      if (isProjectInventoryStale(project.inventoryConfirmedAt, project.inventoryFreshnessHours)) {
        throw new AppError(
          409,
          "INVENTORY_STALE",
          "Please call 75027 51555 to confirm availability while inventory confirmation refreshes."
        );
      }
    }

    const reservationRef = generateReferenceCode(parsed.type === "LAUNCH" ? "SP-LCH" : "SP-RES");
    const blockExpiresAt = new Date(Date.now() + rules.blockDurationMinutes * 60 * 1000);

    const txResult = await prisma.$transaction(async (tx) => {
      let plotNo = "LAUNCH-QUEUE";
      const reservationId = crypto.randomUUID();

      if (parsed.type === "PLOT" && parsed.plotId) {
        const affected = await tx.$executeRaw`
          UPDATE "Plot"
          SET "status" = 'BLOCKED'::"PlotStatus",
              "blockExpiresAt" = ${blockExpiresAt},
              "blockReservationId" = ${reservationId},
              "version" = "version" + 1,
              "lastSyncedAt" = NOW(),
              "updatedAt" = NOW()
          WHERE "id" = ${parsed.plotId}
            AND "projectId" = ${project.id}
            AND "status" = 'AVAILABLE'::"PlotStatus"
            AND "isActiveInventory" = true
        `;

        if (affected === 0) {
          throw new AppError(
            409,
            "PLOT_UNAVAILABLE",
            "Someone is reserving this plot. Try again in 15 minutes."
          );
        }

        const lockedPlot = await tx.plot.findUnique({ where: { id: parsed.plotId } });
        plotNo = lockedPlot?.plotNo || "PLOT";

        await tx.inventoryHistory.create({
          data: {
            projectId: project.id,
            plotId: parsed.plotId,
            action: "ATOMIC_RESERVATION_BLOCK",
            oldStatus: PlotStatus.AVAILABLE,
            newStatus: PlotStatus.BLOCKED,
            reason: `Blocked 15m for ${reservationRef}`,
          },
        });
      }

      const lead = await tx.lead.create({
        data: {
          formType: parsed.type === "LAUNCH" ? "NOTIFY_LAUNCH" : "ONLINE_RESERVATION",
          projectId: project.id,
          plotId: parsed.plotId ?? null,
          name: parsed.buyerName,
          mobile: parsed.buyerMobile,
          mobileLast10,
          mobileVerified: true,
          email: parsed.buyerEmail,
          city: parsed.buyerCity,
          country: parsed.buyerCountry,
          nri: parsed.nri,
          route: "SALES",
          stage: "NEGOTIATION",
          source: "online_reservation",
          utmSource: parsed.utmSource ?? null,
          utmMedium: parsed.utmMedium ?? null,
          utmCampaign: parsed.utmCampaign ?? null,
          pageUrl: parsed.pageUrl ?? null,
          consentAt: new Date(),
          noticeVersion: "dpdp-v1",
          assignedToId: project.responsibleSalesUserId ?? null,
        },
      });

      const reservation = await tx.reservation.create({
        data: {
          id: reservationId,
          ref: reservationRef,
          type: parsed.type === "LAUNCH" ? ReservationType.LAUNCH : ReservationType.PLOT,
          projectId: project.id,
          plotId: parsed.plotId ?? null,
          leadId: lead.id,
          buyerName: parsed.buyerName,
          buyerMobile: parsed.buyerMobile,
          buyerEmail: parsed.buyerEmail,
          buyerCity: parsed.buyerCity,
          buyerCountry: parsed.buyerCountry,
          nri: parsed.nri,
          amountPaise: BigInt(rules.reservationAmountPaise),
          status: ReservationStatus.PENDING_PAYMENT,
          termsVersionId: terms.id,
          termsAcceptedAt: new Date(),
          termsAcceptedIp: ip,
          assignedSalesUserId: project.responsibleSalesUserId ?? null,
        },
      });

      return { reservation, lead, plotNo };
    });

    const gatewayOrder = await paymentGateway.createOrder({
      reservationRef: txResult.reservation.ref,
      plotNo: txResult.plotNo,
      projectSlug: project.slug,
      amountPaise: rules.reservationAmountPaise,
    });

    await prisma.payment.create({
      data: {
        reservationId: txResult.reservation.id,
        gatewayOrderId: gatewayOrder.orderId,
        amountPaise: BigInt(rules.reservationAmountPaise),
        status: PaymentStatus.PENDING,
      },
    });

    await writeAuditLog({
      entity: "Reservation",
      entityId: txResult.reservation.id,
      action: "RESERVATION_INITIATED",
      newValue: {
        ref: txResult.reservation.ref,
        plotId: parsed.plotId,
        gatewayOrderId: gatewayOrder.orderId,
      },
      ip,
    });

    return sendOk(
      res,
      {
        reservation: {
          id: txResult.reservation.id,
          ref: txResult.reservation.ref,
          status: txResult.reservation.status,
          type: txResult.reservation.type,
          amountPaise: Number(txResult.reservation.amountPaise),
          blockExpiresAt: parsed.type === "PLOT" ? blockExpiresAt.toISOString() : null,
        },
        gatewayOrder,
      },
      201
    );
  })
);

/**
 * POST /api/reservations/:ref/cancel-block
 * Releases unpaid 15-min checkout block immediately if buyer cancels/abandons payment modal (FR-RES-07)
 */
publicRouter.post(
  "/reservations/:ref/cancel-block",
  asyncHandler(async (req, res) => {
    const ref = String(req.params.ref);
    const reservation = await prisma.reservation.findUnique({ where: { ref } });
    if (!reservation) throw new AppError(404, "RESERVATION_NOT_FOUND", "Reservation not found");
    if (reservation.status !== ReservationStatus.PENDING_PAYMENT) {
      return sendOk(res, { released: false, status: reservation.status });
    }

    await prisma.$transaction(async (tx) => {
      await tx.reservation.update({
        where: { id: reservation.id },
        data: { status: ReservationStatus.CANCELLED, cancelReason: "Checkout abandoned before payment" },
      });

      if (reservation.plotId) {
        const released = await tx.plot.updateMany({
          where: {
            id: reservation.plotId,
            status: PlotStatus.BLOCKED,
            blockReservationId: reservation.id,
          },
          data: {
            status: PlotStatus.AVAILABLE,
            blockExpiresAt: null,
            blockReservationId: null,
            version: { increment: 1 },
            lastSyncedAt: new Date(),
          },
        });
        if (released.count > 0) {
          await tx.inventoryHistory.create({
            data: {
              projectId: reservation.projectId,
              plotId: reservation.plotId,
              action: "CHECKOUT_ABANDONED_RELEASE",
              oldStatus: PlotStatus.BLOCKED,
              newStatus: PlotStatus.AVAILABLE,
              referenceNo: reservation.ref,
              reason: "Buyer cancelled payment before completion",
            },
          });
        }
      }
    });

    return sendOk(res, { released: true, status: ReservationStatus.CANCELLED });
  })
);

/**
 * GET /api/reservations/:ref
 */
publicRouter.get(
  "/reservations/:ref",
  asyncHandler(async (req, res) => {
    const ref = String(req.params.ref);
    const reservation = await prisma.reservation.findUnique({
      where: { ref },
      include: {
        project: {
          select: { id: true, name: true, slug: true, area: true, city: true, dtcpNo: true, reraNo: true },
        },
        plot: {
          select: {
            id: true,
            plotNo: true,
            sizeCents: true,
            sizeSqft: true,
            facing: true,
            roadWidthFt: true,
            totalPricePaise: true,
          },
        },
        payments: {
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    });

    if (!reservation) {
      throw new AppError(404, "RESERVATION_NOT_FOUND", "Reservation reference not found");
    }

    const latestPayment = reservation.payments[0];
    return sendOk(res, {
      reservation: {
        id: reservation.id,
        ref: reservation.ref,
        type: reservation.type,
        status: reservation.status,
        buyerName: reservation.buyerName,
        buyerMobileMasked: maskMobile(reservation.buyerMobile),
        buyerEmailMasked: maskEmail(reservation.buyerEmail),
        buyerCity: reservation.buyerCity,
        buyerCountry: reservation.buyerCountry,
        nri: reservation.nri,
        amountPaise: Number(reservation.amountPaise),
        paidAt: reservation.paidAt,
        validUntil: reservation.extendedUntil ?? reservation.validUntil,
        cancelReason: reservation.cancelReason,
        project: reservation.project,
        plot: reservation.plot,
        payment: latestPayment
          ? {
              gatewayOrderId: latestPayment.gatewayOrderId,
              gatewayPaymentId: latestPayment.gatewayPaymentId,
              method: latestPayment.method,
              status: latestPayment.status,
              refundStatus: latestPayment.refundStatus,
            }
          : null,
      },
    });
  })
);

/**
 * GET /api/reservations/:ref/receipt.pdf
 */
publicRouter.get(
  "/reservations/:ref/receipt.pdf",
  asyncHandler(async (req, res) => {
    const ref = String(req.params.ref);
    const reservation = await prisma.reservation.findUnique({
      where: { ref },
      include: {
        project: true,
        plot: true,
        payments: { where: { status: PaymentStatus.CAPTURED }, orderBy: { createdAt: "desc" }, take: 1 },
      },
    });

    if (!reservation || !reservation.paidAt) {
      throw new AppError(404, "RECEIPT_UNAVAILABLE", "Confirmed payment receipt not found");
    }

    const pdf = await generateReservationReceiptPdf({
      ref: reservation.ref,
      type: reservation.type,
      projectName: reservation.project.name,
      projectArea: reservation.project.area,
      reraNo: reservation.project.reraNo,
      dtcpNo: reservation.project.dtcpNo,
      plotNo: reservation.plot?.plotNo,
      plotSizeCents: reservation.plot ? Number(reservation.plot.sizeCents) : null,
      plotFacing: reservation.plot?.facing,
      buyerName: reservation.buyerName,
      buyerMobile: maskMobile(reservation.buyerMobile),
      buyerEmail: maskEmail(reservation.buyerEmail),
      buyerCity: reservation.buyerCity,
      buyerCountry: reservation.buyerCountry,
      nri: reservation.nri,
      amountPaise: Number(reservation.amountPaise),
      gatewayPaymentId: reservation.payments[0]?.gatewayPaymentId || "CONFIRMED",
      paidAt: reservation.paidAt,
      validUntil: reservation.extendedUntil ?? reservation.validUntil,
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${reservation.ref}-receipt.pdf"`);
    res.send(pdf);
  })
);

/**
 * POST /api/leads
 */
publicRouter.post(
  "/leads",
  leadPostLimiter,
  asyncHandler(async (req, res) => {
    const parsed = createLeadSchema.parse(req.body);
    const mobileLast10 = extractLast10Digits(parsed.mobile);

    if (parsed.idempotencyKey) {
      const existingKey = await prisma.lead.findUnique({
        where: { idempotencyKey: parsed.idempotencyKey },
      });
      if (existingKey) {
        return sendOk(res, { lead: existingKey, deduplicated: true });
      }
    }

    const thirtySecondsAgo = new Date(Date.now() - 30 * 1000);
    const recentTap = await prisma.lead.findFirst({
      where: {
        mobileLast10,
        formType: parsed.formType,
        projectId: parsed.projectId ?? null,
        createdAt: { gte: thirtySecondsAgo },
      },
      orderBy: { createdAt: "desc" },
    });
    if (recentTap) {
      return sendOk(res, { lead: recentTap, deduplicated: true });
    }

    let project = null;
    if (parsed.projectId) {
      project = await prisma.project.findUnique({ where: { id: parsed.projectId } });
    }

    const thirtyDaysAgo = new Date(Date.now() - 30 * 86400000);
    const existingLead = await prisma.lead.findFirst({
      where: {
        mobileLast10,
        createdAt: { gte: thirtyDaysAgo },
      },
      orderBy: { createdAt: "desc" },
    });

    let lead;
    if (existingLead) {
      lead = await prisma.lead.update({
        where: { id: existingLead.id },
        data: {
          projectId: parsed.projectId ?? existingLead.projectId,
          plotId: parsed.plotId ?? existingLead.plotId,
          email: parsed.email || existingLead.email,
          visitDate: parsed.visitDate ? new Date(parsed.visitDate) : existingLead.visitDate,
          visitSlot: parsed.visitSlot ?? existingLead.visitSlot,
          pickupNeeded: parsed.pickupNeeded ?? existingLead.pickupNeeded,
          message: parsed.message
            ? `${existingLead.message || ""}\n[${parsed.formType}] ${parsed.message}`.trim()
            : existingLead.message,
          utmSource: parsed.utmSource ?? existingLead.utmSource,
          utmMedium: parsed.utmMedium ?? existingLead.utmMedium,
          utmCampaign: parsed.utmCampaign ?? existingLead.utmCampaign,
          lastActivityAt: new Date(),
        },
      });
      await prisma.leadEvent.create({
        data: {
          leadId: lead.id,
          event: `FORM_${parsed.formType}`,
          detail: `Updated existing 30-day lead from ${parsed.formType}${project ? ` (${project.name})` : ""}`,
        },
      });
    } else {
      lead = await prisma.lead.create({
        data: {
          formType: parsed.formType,
          projectId: parsed.projectId ?? null,
          plotId: parsed.plotId ?? null,
          name: parsed.name,
          mobile: parsed.mobile,
          mobileLast10,
          email: parsed.email || null,
          city: parsed.city || null,
          country: parsed.country || null,
          nri: parsed.nri ?? false,
          visitDate: parsed.visitDate ? new Date(parsed.visitDate) : null,
          visitSlot: parsed.visitSlot ?? null,
          pickupNeeded: parsed.pickupNeeded ?? false,
          budgetBand: parsed.budgetBand ?? null,
          preferredLocation: parsed.preferredLocation ?? null,
          timeline: parsed.timeline ?? null,
          lookingFor: parsed.lookingFor ?? null,
          message: parsed.message ?? null,
          route: "SALES",
          stage: parsed.formType === "BOOK_SITE_VISIT" ? "SITE_VISIT_SCHEDULED" : "NEW",
          source: parsed.utmSource || "website",
          utmSource: parsed.utmSource ?? null,
          utmMedium: parsed.utmMedium ?? null,
          utmCampaign: parsed.utmCampaign ?? null,
          pageUrl: parsed.pageUrl ?? null,
          idempotencyKey: parsed.idempotencyKey ?? null,
          consentAt: new Date(),
          noticeVersion: parsed.noticeVersion,
          assignedToId: project?.responsibleSalesUserId ?? null,
        },
      });
      await prisma.leadEvent.create({
        data: {
          leadId: lead.id,
          event: `CREATED_${parsed.formType}`,
          detail: `Submitted via website${project ? ` for ${project.name}` : ""}`,
        },
      });
    }

    let siteVisit = null;
    if (parsed.formType === "BOOK_SITE_VISIT" && parsed.projectId && parsed.visitDate) {
      siteVisit = await prisma.siteVisit.create({
        data: {
          leadId: lead.id,
          projectId: parsed.projectId,
          plotId: parsed.plotId ?? null,
          visitDate: new Date(parsed.visitDate),
          visitSlot: parsed.visitSlot || "10:00 AM",
          pickupNeeded: parsed.pickupNeeded ?? false,
          status: SiteVisitStatus.SCHEDULED,
          assignedToId: project?.responsibleSalesUserId ?? null,
        },
      });

      await enqueueOutbox({
        channel: OutboxChannel.WHATSAPP,
        recipient: parsed.mobile,
        template: "site_visit_confirmation",
        payload: {
          leadId: lead.id,
          projectName: project?.name ?? "Star Promoters Project",
          mapPinUrl: project?.mapPinUrl ?? null,
          visitDate: parsed.visitDate,
          visitSlot: parsed.visitSlot || "10:00 AM",
          salesPhone: "75027 51555",
          email: parsed.email,
        },
      });
    }

    await enqueueOutbox({
      channel: OutboxChannel.CRM,
      recipient: "crm-pipeline",
      template: "lead_created",
      payload: {
        leadId: lead.id,
        formType: parsed.formType,
        projectId: parsed.projectId,
        plotId: parsed.plotId,
        utmSource: parsed.utmSource,
        utmCampaign: parsed.utmCampaign,
      },
    });

    return sendOk(
      res,
      {
        lead,
        siteVisit,
        confirmation:
          parsed.formType === "BOOK_SITE_VISIT"
            ? {
                status: "SCHEDULED",
                message: "Your site visit is scheduled. Confirmation and location pin sent on WhatsApp.",
              }
            : {
                status: "SAVED",
                message: "Thank you. Our Star Promoters team will reach out shortly.",
              },
      },
      201
    );
  })
);
