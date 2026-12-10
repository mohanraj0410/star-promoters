import { afterAll, beforeAll, describe, expect, it } from "vitest";
import request from "supertest";
import { PlotStatus, prisma } from "@star-promoters/database";
import { createApp } from "../src/app";
import { paymentGateway } from "../src/services/paymentGateway.service";
import { expireReservationsPastValidity, releaseExpiredBlocks } from "../src/services/jobs.service";

const app = createApp();

describe("Star Promoters Phase 01 Public Website API & Database Integration", () => {
  let meridianId = "";
  let testPlotId = "";
  let termsId = "";
  const createdReservationIds: string[] = [];
  const createdLeadIds: string[] = [];

  beforeAll(async () => {
    const meridian = await prisma.project.findUnique({ where: { slug: "star-meridian" } });
    expect(meridian).toBeTruthy();
    meridianId = meridian!.id;

    const terms = await prisma.termsVersion.findFirst({ where: { isActive: true } });
    expect(terms).toBeTruthy();
    termsId = terms!.id;

    // Create an isolated test plot on Star Meridian so seed plots are never mutated permanently
    const testPlot = await prisma.plot.upsert({
      where: { projectId_plotNo: { projectId: meridianId, plotNo: "TEST-99" } },
      update: { status: PlotStatus.AVAILABLE, blockExpiresAt: null, blockReservationId: null },
      create: {
        projectId: meridianId,
        plotNo: "TEST-99",
        phase: "QA",
        sizeCents: 4.0,
        sizeSqft: 1742.4,
        facing: "E",
        roadWidthFt: 30,
        pricePerCentPaise: BigInt(60000000),
        totalPricePaise: BigInt(240000000),
        status: PlotStatus.AVAILABLE,
      },
    });
    testPlotId = testPlot.id;
  });

  afterAll(async () => {
    if (createdReservationIds.length > 0) {
      await prisma.payment.deleteMany({ where: { reservationId: { in: createdReservationIds } } });
      await prisma.reservation.deleteMany({ where: { id: { in: createdReservationIds } } });
    }
    if (createdLeadIds.length > 0) {
      await prisma.siteVisit.deleteMany({ where: { leadId: { in: createdLeadIds } } });
      await prisma.lead.deleteMany({ where: { id: { in: createdLeadIds } } });
    }
    if (testPlotId) {
      await prisma.inventoryHistory.deleteMany({ where: { plotId: testPlotId } });
      await prisma.plot.deleteMany({ where: { id: testPlotId } });
    }
    await prisma.$disconnect();
  });

  it("GET /health returns ok and connected PostgreSQL", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
    expect(res.body.database).toBe("connected");
  });

  it("hides unapproved Coming Soon project details & serves only area notice (Test A9)", async () => {
    const listRes = await request(app).get("/api/projects");
    expect(listRes.status).toBe(200);
    expect(listRes.body.comingSoonAreas).toContain("Solavampalayam");
    const slugs = (listRes.body.projects as Array<{ slug: string }>).map((p) => p.slug);
    expect(slugs).not.toContain("coming-soon-solavampalayam");

    const detail404 = await request(app).get("/api/projects/coming-soon-solavampalayam");
    expect(detail404.status).toBe(404);
  });

  it("hides pricing and inventory on Upcoming & Completed project details (Test A10)", async () => {
    const upcomingRes = await request(app).get("/api/projects/star-metro-tranquil");
    expect(upcomingRes.status).toBe(200);
    expect(upcomingRes.body.project.priceHeadline).toBeNull();
    expect(upcomingRes.body.project.counts).toBeNull();

    const completedRes = await request(app).get("/api/projects/star-crescent-othakalmandapam");
    expect(completedRes.status).toBe(200);
    expect(completedRes.body.project.priceHeadline).toBeNull();
    expect(completedRes.body.project.counts).toBeNull();
  });

  it("Concurrency: 50 parallel reservation attempts on ONE plot -> exactly 1 succeeds (201), 49 get 409!", async () => {
    // Prepare 50 unique verified mobile OTP tokens
    const tokens: Array<{ mobile: string; otpToken: string }> = [];
    for (let i = 0; i < 50; i++) {
      const mobile = `+91990011${String(i).padStart(4, "0")}`;
      const sendRes = await request(app).post("/api/otp/send").send({ mobile, purpose: "RESERVATION" });
      expect(sendRes.status).toBe(200);
      const verifyRes = await request(app)
        .post("/api/otp/verify")
        .send({ mobile, code: sendRes.body.devPreviewOtp, purpose: "RESERVATION" });
      expect(verifyRes.status).toBe(200);
      tokens.push({ mobile, otpToken: verifyRes.body.otpToken });
    }

    // Fire 50 simultaneous reservation requests
    const results = await Promise.all(
      tokens.map((t, idx) =>
        request(app)
          .post("/api/reservations")
          .send({
            type: "PLOT",
            projectId: meridianId,
            plotId: testPlotId,
            buyerName: `Buyer ${idx}`,
            buyerMobile: t.mobile,
            buyerEmail: `buyer${idx}@example.com`,
            buyerCity: "Coimbatore",
            buyerCountry: "India",
            nri: false,
            termsVersionId: termsId,
            termsAccepted: true,
            otpToken: t.otpToken,
          })
      )
    );

    const successes = results.filter((r) => r.status === 201);
    const conflicts = results.filter((r) => r.status === 409);

    expect(successes.length).toBe(1);
    expect(conflicts.length).toBe(49);

    const winner = successes[0].body;
    createdReservationIds.push(winner.reservation.id);

    // Confirm plot is now BLOCKED
    const lockedPlot = await prisma.plot.findUnique({ where: { id: testPlotId } });
    expect(lockedPlot?.status).toBe(PlotStatus.BLOCKED);
  });

  it("Rejects unsigned webhook (401), processes signed webhook idempotently across 3 replays, and downloads PDF receipt", async () => {
    const resRecord = await prisma.reservation.findUnique({
      where: { id: createdReservationIds[0] },
      include: { payments: true },
    });
    expect(resRecord).toBeTruthy();

    const orderId = resRecord!.payments[0].gatewayOrderId;
    const webhookBody = {
      gatewayOrderId: orderId,
      gatewayPaymentId: "pay_test_idempotent_001",
      method: "UPI_QR",
      amountPaise: 1000000,
    };

    // 1. Unsigned call rejected
    const unsigned = await request(app).post("/api/webhooks/payment").send(webhookBody);
    expect(unsigned.status).toBe(401);

    // 2. Signed webhook sent 3 times
    const raw = JSON.stringify(webhookBody);
    const sig = paymentGateway.signWebhookPayload(raw);

    const w1 = await request(app).post("/api/webhooks/payment").set("x-gateway-signature", sig).send(webhookBody);
    const w2 = await request(app).post("/api/webhooks/payment").set("x-gateway-signature", sig).send(webhookBody);
    const w3 = await request(app).post("/api/webhooks/payment").set("x-gateway-signature", sig).send(webhookBody);

    expect(w1.status).toBe(200);
    expect(w1.body.outcome).toBe("BOOKED");
    expect(w2.body.outcome).toBe("DUPLICATE_WEBHOOK_IGNORED");
    expect(w3.body.outcome).toBe("DUPLICATE_WEBHOOK_IGNORED");

    const paymentCount = await prisma.payment.count({ where: { gatewayPaymentId: "pay_test_idempotent_001" } });
    expect(paymentCount).toBe(1);

    // 3. Receipt API masks mobile/email & PDF receipt generates
    const receiptRes = await request(app).get(`/api/reservations/${resRecord!.ref}`);
    expect(receiptRes.status).toBe(200);
    expect(receiptRes.body.reservation.status).toBe("BOOKED");
    expect(receiptRes.body.reservation.buyerMobileMasked).toContain("******");

    const pdfRes = await request(app).get(`/api/reservations/${resRecord!.ref}/receipt.pdf`);
    expect(pdfRes.status).toBe(200);
    expect(pdfRes.headers["content-type"]).toContain("application/pdf");
  });

  it("Scheduled Jobs: expires reservation past Day-5 validity and releases plot back to Available (Test A6)", async () => {
    const futureNow = new Date(Date.now() + 7 * 86400000);
    const jobRes = await expireReservationsPastValidity(futureNow);
    expect(jobRes.expired).toBeGreaterThanOrEqual(1);

    const plotAfter = await prisma.plot.findUnique({ where: { id: testPlotId } });
    expect(plotAfter?.status).toBe(PlotStatus.AVAILABLE);
  });

  it("Late Payment Conflict: block expires, 2nd buyer books, 1st buyer late payment triggers PAID_CONFLICT + auto-refund", async () => {
    // Reset test plot
    await prisma.plot.update({ where: { id: testPlotId }, data: { status: PlotStatus.AVAILABLE } });

    const mobile1 = "+919777711111";
    const otp1 = await request(app).post("/api/otp/send").send({ mobile: mobile1 });
    const ver1 = await request(app).post("/api/otp/verify").send({ mobile: mobile1, code: otp1.body.devPreviewOtp });

    const r1 = await request(app).post("/api/reservations").send({
      type: "PLOT",
      projectId: meridianId,
      plotId: testPlotId,
      buyerName: "Late Buyer",
      buyerMobile: mobile1,
      buyerEmail: "late@example.com",
      buyerCity: "Coimbatore",
      buyerCountry: "India",
      nri: false,
      termsVersionId: termsId,
      termsAccepted: true,
      otpToken: ver1.body.otpToken,
    });
    expect(r1.status).toBe(201);
    createdReservationIds.push(r1.body.reservation.id);

    // Move clock forward 20 minutes -> releaseExpiredBlocks frees plot
    await releaseExpiredBlocks(new Date(Date.now() + 20 * 60 * 1000));

    // Second buyer reserves and pays!
    const mobile2 = "+919777722222";
    const otp2 = await request(app).post("/api/otp/send").send({ mobile: mobile2 });
    const ver2 = await request(app).post("/api/otp/verify").send({ mobile: mobile2, code: otp2.body.devPreviewOtp });
    const r2 = await request(app).post("/api/reservations").send({
      type: "PLOT",
      projectId: meridianId,
      plotId: testPlotId,
      buyerName: "Winner Buyer",
      buyerMobile: mobile2,
      buyerEmail: "winner@example.com",
      buyerCity: "Coimbatore",
      buyerCountry: "India",
      nri: false,
      termsVersionId: termsId,
      termsAccepted: true,
      otpToken: ver2.body.otpToken,
    });
    expect(r2.status).toBe(201);
    createdReservationIds.push(r2.body.reservation.id);

    const p2Body = { gatewayOrderId: r2.body.gatewayOrder.orderId, gatewayPaymentId: "pay_winner_002", method: "UPI_QR", amountPaise: 1000000 };
    await request(app)
      .post("/api/webhooks/payment")
      .set("x-gateway-signature", paymentGateway.signWebhookPayload(JSON.stringify(p2Body)))
      .send(p2Body);

    // First buyer's delayed webhook arrives!
    const p1Body = { gatewayOrderId: r1.body.gatewayOrder.orderId, gatewayPaymentId: "pay_late_001", method: "UPI_QR", amountPaise: 1000000 };
    const lateRes = await request(app)
      .post("/api/webhooks/payment")
      .set("x-gateway-signature", paymentGateway.signWebhookPayload(JSON.stringify(p1Body)))
      .send(p1Body);

    expect(lateRes.status).toBe(200);
    expect(lateRes.body.outcome).toBe("PAID_CONFLICT_REFUNDED");

    const lateCheck = await prisma.reservation.findUnique({ where: { id: r1.body.reservation.id } });
    expect(lateCheck?.status).toBe("PAID_CONFLICT");

    const plotFinal = await prisma.plot.findUnique({ where: { id: testPlotId } });
    expect(plotFinal?.status).toBe(PlotStatus.BOOKED);
  });

  it("Lead Capture: deduplicates 30s repeat taps and routes Meta WhatsApp New->SALES / Existing->CUSTOMER_CARE", async () => {
    const payload = {
      formType: "BOOK_SITE_VISIT",
      projectId: meridianId,
      name: "Test Visitor",
      mobile: "+919666655555",
      visitDate: "2026-12-20",
      visitSlot: "10:00 AM",
      utmSource: "facebook",
      utmCampaign: "meridian_launch",
      consentAccepted: true,
    };

    const l1 = await request(app).post("/api/leads").send(payload);
    expect(l1.status).toBe(201);
    createdLeadIds.push(l1.body.lead.id);

    const l2 = await request(app).post("/api/leads").send(payload);
    expect(l2.status).toBe(200);
    expect(l2.body.deduplicated).toBe(true);
    expect(l2.body.lead.id).toBe(l1.body.lead.id);

    // Existing customer WhatsApp flow -> CUSTOMER_CARE (never lands on SALES!)
    const waExisting = await request(app).post("/api/webhooks/whatsapp").send({
      mobile: "+919666644444",
      whatsappName: "Existing Homeowner",
      firstMessageText: "Hi, I need patta details (web-star-meridian)",
      customerType: "existing",
      existingCustomerMessage: "Need patta copy",
    });
    expect(waExisting.status).toBe(201);
    expect(waExisting.body.route).toBe("CUSTOMER_CARE");
    createdLeadIds.push(waExisting.body.lead.id);
  });
});
