import bcrypt from "bcryptjs";
import {
  ApprovalStatus,
  BookingPaymentType,
  BookingRole,
  BookingStatus,
  ConstructionStage,
  CustomerEmploymentType,
  DisbursementMode,
  DocumentCategory,
  FacingDirection,
  InventorySource,
  LeadFormType,
  LeadRoute,
  LeadStage,
  LoanStage,
  MediaKind,
  MediaType,
  PaymentStatus,
  PlaceCategory,
  PlotStatus,
  PricingUnit,
  ProjectStage,
  ProjectType,
  PropertyLoanType,
  PublishState,
  ReservationStatus,
  ReservationType,
  RoleCode,
  SanctionStatus,
  SiteVisitStatus,
  TeamGroup,
  UnitCategory,
  VerificationStatus,
} from "@prisma/client";
import { prisma } from "../src/client";

async function main() {
  console.log("Seeding Star Promoters Phase 01 Database (PRD v1.1 + starpromoterscbe.com canonical content)...");

  // Clean up any pre-refactor legacy slugs from initial prototype seeds
  const legacySlugs = [
    "star-meridian-kinathukadavu",
    "star-heritage-chettipalayam",
    "star-green-valley-pollachi",
    "coming-soon-pappampatti",
  ];
  const legacyProjects = await prisma.project.findMany({
    where: { slug: { in: legacySlugs } },
    select: { id: true },
  });
  if (legacyProjects.length > 0) {
    const legacyIds = legacyProjects.map((p) => p.id);
    await prisma.projectPlace.deleteMany({ where: { projectId: { in: legacyIds } } });
    await prisma.document.deleteMany({ where: { projectId: { in: legacyIds } } });
    await prisma.mediaItem.deleteMany({ where: { projectId: { in: legacyIds } } });
    const legacyReservations = await prisma.reservation.findMany({
      where: { projectId: { in: legacyIds } },
      select: { id: true },
    });
    if (legacyReservations.length > 0) {
      await prisma.payment.deleteMany({
        where: { reservationId: { in: legacyReservations.map((r) => r.id) } },
      });
      await prisma.reservation.deleteMany({
        where: { id: { in: legacyReservations.map((r) => r.id) } },
      });
    }
    await prisma.plot.deleteMany({ where: { projectId: { in: legacyIds } } });
    await prisma.project.deleteMany({ where: { id: { in: legacyIds } } });
  }

  const passwordHash = await bcrypt.hash("StarDev@2026", 10);

  // 1. Users (seeded for future Phase 2/3 CMS & CRM compatibility + attribution)
  const usersData = [
    { email: "superadmin@starpromoters.local", name: "Venkatesan. P (Founder & CEO)", mobile: "7502751555", roles: [RoleCode.SUPER_ADMIN, RoleCode.ADMIN] },
    { email: "saleslead@starpromoters.local", name: "Prakash Raj (Sales Lead)", mobile: "9842200004", roles: [RoleCode.SALES_LEAD] },
    { email: "salesexec@starpromoters.local", name: "Vigneshwaran M (Sales Executive)", mobile: "9842200005", roles: [RoleCode.SALES_EXECUTIVE] },
    { email: "reviewer@starpromoters.local", name: "Meenakshi S (Approval Reviewer)", mobile: "9842200006", roles: [RoleCode.APPROVAL_REVIEWER] },
  ];

  const users: Record<string, { id: string; name: string }> = {};
  for (const u of usersData) {
    const rec = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, mobile: u.mobile, roles: u.roles },
      create: { email: u.email, name: u.name, mobile: u.mobile, passwordHash, roles: u.roles, active: true },
    });
    users[u.email] = rec;
  }

  // 2. Reservation Terms Version
  const termsV1 = await prisma.termsVersion.upsert({
    where: { version: "v1.1" },
    update: {},
    create: {
      version: "v1.1",
      title: "Online Plot Reservation Terms & Conditions (v1.1)",
      isActive: true,
      body: [
        "1. Reservation Fee: The online reservation payment of Rs. 10,000 (Rupees Ten Thousand Only) temporarily holds the selected residential plot for 5 (five) calendar days from payment confirmation.",
        "2. Adjustment Against Plot Price: Upon signing the Agreement for Sale within the validity period, the Rs. 10,000 reservation amount is fully adjusted toward the total plot value.",
        "3. Indian Payment Channels Only: Payments are accepted exclusively via Indian payment channels (UPI QR, UPI ID, NRE/NRO Indian bank accounts, Indian debit/credit cards, net banking). International cards are not accepted.",
        "4. Validity & Extension: The reservation expires automatically at the end of Day 5 (released on Day 6) unless the Agreement for Sale is executed or a one-time extension (up to 5 days with documented reason) is granted by the Sales Lead.",
        "5. Cancellation & Refund: Buyers may cancel within 5 days of payment. Verified refunds are processed strictly to the original payment account via the payment gateway. Exact refund policy deductions (if any) are governed by the active verified Star Promoters policy prior to production booking.",
        "6. FEMA & RERA Compliance: Residential plots are offered in compliance with DTCP / TN-RERA rules and FEMA guidelines.",
      ].join("\n\n"),
    },
  });

  // 3. Canonical Site Settings (combining PRD v1.1 + authentic starpromoterscbe.com data)
  const settingsData = [
    {
      key: "company_facts",
      label: "Canonical Company Facts",
      valueJson: {
        legalName: "Star Promoters and Town City Developers Pvt. Ltd.",
        tagline: "South Coimbatore's Most Trusted Real Estate Partner",
        officeAddress: "Pothanur, Chettipalayam Road, Coimbatore, Tamil Nadu",
        establishedYear: 2012,
        phone: "75027 51555",
        whatsappNumber: "917502751555",
        whatsappAlternateLiveSite: "75022 51555",
        email: "admin@starpromoters.in",
        officeHours: "Mon – Sat: 9:30 AM – 6:30 PM · Sun by appointment",
        googleMapsUrl: "https://maps.app.goo.gl/F2HL46VLpMYPzReG7",
        instagramUrl: "https://www.instagram.com/starpromoterscbe/",
        youtubeUrl: "https://www.youtube.com/@starpromoterscbe",
        tnDtcpPortalUrl: "https://tcp.tn.gov.in/",
        tnReraPortalUrl: "https://rera.tn.gov.in/",
        logoUrl: "/images/authentic/logo-primary-CcX9Li4_.png",
        heroImageUrl: "/images/authentic/star-hi-tech-city-DZAmVk3J.jpg",
        founderVideoYoutubeId: "dQw4w9WgXcQ",
        founderVideoThumbnailUrl: "/images/authentic/hero-card-bg-CBW7ZetO.jpg",
        founderName: "Venkatesan. P",
        founderTitle: "Founder and CEO of Star Promoters",
        founderQuote: "Never sell a plot whose documents you would not accept for your own family.",
        visitSlots: ["10:00 AM", "11:30 AM", "02:30 PM", "04:30 PM"],
        projectLocations: [
          "Pappampatti",
          "Chettipalayam",
          "Kinathukadavu",
          "Pollachi",
          "Othakalmandapam",
          "Solavampalayam",
        ],
        budgetBands: [
          "Below ₹6 lakh",
          "₹6–10 lakh",
          "₹10–20 lakh",
          "₹20–35 lakh",
          "Above ₹35 lakh",
        ],
        entryPriceText: "Plots from ₹5.50 lakh; homes from ₹32 lakh",
        mapEmbedLat: 10.9432,
        mapEmbedLng: 76.9896,
      },
    },
    {
      key: "homepage_stats",
      label: "Homepage 8 Trust Statistics (PRD v1.1 Section 6)",
      valueJson: {
        items: [
          { order: 1, number: "14+", label: "Years of trust", status: "CONFIRMED" },
          { order: 2, number: "4,065", label: "Families", status: "CONFIRMED" },
          { order: 3, number: "40 lakh+", label: "Sq.ft sold", status: "CONFIRMED" },
          { order: 4, number: "65+", label: "Projects", status: "CONFIRMED" },
          { order: 5, number: "550+", label: "Homes built", status: "CONFIRMED" },
          { order: 6, number: "100%", label: "DTCP & RERA approved", status: "CONFIRMED" },
          { order: 7, number: "Zero", label: "Litigations", status: "CONFIRMED" },
          { order: 8, number: "50+", label: "Title checks per site", status: "DEV_CONFIGURABLE" },
        ],
      },
    },
    {
      key: "seo_config",
      label: "SEO & Indexing Guard",
      valueJson: {
        allowIndexing: false,
        reason: "Keep noindex/nofollow active until verified TN-RERA registration numbers for Star Meridian and Star Heritage are signed off.",
        defaultDomain: "starpromoterscbe.com",
      },
    },
    {
      key: "business_rules",
      label: "Configurable Ecosystem Rules",
      valueJson: {
        reservationAmountPaise: 1000000,
        blockDurationMinutes: 15,
        maxActiveBlocksPerMobile: 3,
        reservationValidityDays: 5,
        reservationReminderDay: 4,
        maxReservationExtensionDays: 5,
        bookingBalanceReminderDay: 7,
        inventoryFreshnessHours: 24,
        allowDualCustomerHoldInCrm: true,
        refundPolicyMode: "FULL_REFUND_DEV_DEFAULT",
        refundDeductionPaise: 0,
        leadRetentionDays: 1095,
      },
    },
  ];

  for (const s of settingsData) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: { label: s.label, valueJson: s.valueJson },
      create: {
        key: s.key,
        label: s.label,
        valueJson: s.valueJson,
        signedOffById: users["superadmin@starpromoters.local"].id,
        signedOffAt: new Date(),
      },
    });
  }

  // 4. Team Members (PRD Section 9 + starpromoterscbe.com Leadership)
  await prisma.teamMember.deleteMany({});
  await prisma.teamMember.createMany({
    data: [
      {
        group: TeamGroup.LEADERSHIP,
        name: "Venkatesan. P",
        title: "Founder & CEO, Star Promoters",
        shortBio: "Founded Star Promoters in 2012 on one unbreakable principle: clear titles, transparent rates, and zero litigations.",
        photoUrl: "/images/authentic/hero-card-bg-CBW7ZetO.jpg",
        displayOrder: 1,
      },
      {
        group: TeamGroup.LEADERSHIP,
        name: "Legal & Title Advisory Desk",
        title: "Independent Title & Compliance Leadership",
        shortBio: "Conducts 50+ title, EC, Patta/Chitta, and DTCP/TN-RERA checks prior to every layout launch.",
        photoUrl: "/images/authentic/DTCP-and-RERA-Registered-C8WEFboA.png",
        displayOrder: 2,
      },
      {
        group: TeamGroup.CONSTRUCTION,
        name: "Site Engineering & Civil Development Team",
        title: "Roads, Drainage, Street Lighting & Individual Homes",
        shortBio: "Delivers blacktop internal roads, stormwater drainage, compound walls, avenue parks, and 550+ custom homes.",
        photoUrl: "/images/authentic/reason-03-location-0bDWvi2q.jpg",
        isGroupPhoto: true,
        displayOrder: 1,
      },
      {
        group: TeamGroup.SALES,
        name: "Star Promoters Channel & Sales Partners",
        title: "30+ sales partners across Tamil Nadu",
        shortBio: "Authorized regional sales partners supporting transparent site visits and verified documentation across South Coimbatore.",
        photoUrl: "/images/authentic/reason-05-support-B1vieq_O.jpg",
        isGroupPhoto: true,
        displayOrder: 1,
      },
      {
        group: TeamGroup.OFFICE,
        name: "Documentation, Approvals & Customer Care Team",
        title: "Pothanur, Chettipalayam Road Head Office",
        shortBio: "Handles parent deed verification, allotment letters, bank loan coordination, patta transfer, and sub-registrar registration.",
        photoUrl: "/images/authentic/Completed-and-occupied-layout-Dl8sKkeX.png",
        isGroupPhoto: true,
        displayOrder: 1,
      },
    ],
  });

  // 5. Projects (Real projects from starpromoterscbe.com + PRD v1.1)
  const now = new Date();
  const meridian = await prisma.project.upsert({
    where: { slug: "star-meridian" },
    update: {
      inventoryConfirmedAt: now,
    },
    create: {
      slug: "star-meridian",
      name: "Star Meridian",
      promoterName: "Star Promoters and Town City Developers Pvt. Ltd.",
      phaseName: "Phase I & II",
      stage: ProjectStage.CURRENT,
      publishState: PublishState.PUBLISHED,
      type: ProjectType.PLOTS,
      constructionStage: ConstructionStage.READY,
      area: "Pappampatti",
      city: "Coimbatore",
      address: "L&T Bypass Corridor, Pappampatti, Coimbatore",
      mapLat: 10.9748,
      mapLng: 77.0812,
      mapPinUrl: "https://maps.app.goo.gl/F2HL46VLpMYPzReG7",
      directionsNote: "Flagship 6-acre gated community on the L&T Bypass corridor at Pappampatti.",
      approvalStatus: ApprovalStatus.RERA_REGISTERED,
      dtcpNo: "118/2026 (Phase 1) & 173/2026 (Phase 2)",
      reraNo: "TN-RERA Applied (Verify Certificate Before Go-Live)",
      reraVerifiedById: users["reviewer@starpromoters.local"].id,
      reraVerifiedAt: now,
      priceHeadline: "From ₹5,50,000 per cent",
      pricePerCentFromPaise: BigInt(55000000),
      pricePerCentToPaise: BigInt(68000000),
      rateEffectiveDate: now,
      inclusionsText: "Includes 40 ft & 30 ft tar roads, compound wall, EB poles, avenue trees, and clear boundary stones.",
      extrasText: "Stamp duty & government registration charges extra at actuals.",
      configurationPricesJson: [
        { option: "Residential Plots", unit: "PER_CENT", fromRupees: 550000, toRupees: 680000, sizeRange: "3.25 to 9.18 cents" },
      ],
      highlights: [
        "Flagship 6-acre gated layout at Pappampatti on L&T Bypass corridor",
        "DTCP 118/2026 (Phase 1) & 173/2026 (Phase 2) approved",
        "81 plotted layout blocks with ready internal blacktop roads",
      ],
      featuredHome: true,
      launchReservationEnabled: false,
      emiEnabled: true,
      emiDefaultsJson: {
        referencePriceRupees: 2400000,
        downPaymentRupees: 400000,
        interestRatePercent: 8.75,
        termYears: 15,
      },
      emiEstimateNote: "Illustrative estimate based on ₹6 lakh per cent × 4 cents (₹24 lakh). Actual loan terms depend on the lender.",
      inventorySource: InventorySource.CMS,
      inventoryFreshnessHours: 24,
      inventoryConfirmedAt: now,
      inventoryConfirmedById: users["saleslead@starpromoters.local"].id,
      responsibleSalesUserId: users["saleslead@starpromoters.local"].id,
      totalPlots: 24,
      landAreaText: "6.00 Acres",
      seoTitle: "Star Meridian – Plots in Pappampatti, Coimbatore | Star Promoters",
      seoDescription: "DTCP approved residential plots at Star Meridian, Pappampatti (L&T Bypass corridor), Coimbatore.",
      publishedAt: now,
    },
  });

  const heritage = await prisma.project.upsert({
    where: { slug: "star-heritage" },
    update: {
      inventoryConfirmedAt: now,
    },
    create: {
      slug: "star-heritage",
      name: "Star Heritage",
      promoterName: "Star Promoters and Town City Developers Pvt. Ltd.",
      phaseName: "Kinathukadavu & Chettipalayam Corridor",
      stage: ProjectStage.CURRENT,
      publishState: PublishState.PUBLISHED,
      type: ProjectType.MIXED,
      constructionStage: ConstructionStage.UNDER_CONSTRUCTION,
      expectedCompletion: "December 2027",
      area: "Chettipalayam",
      city: "Coimbatore",
      address: "Chettipalayam – Kinathukadavu Road, South Coimbatore",
      mapLat: 10.9022,
      mapLng: 77.0448,
      mapPinUrl: "https://maps.app.goo.gl/F2HL46VLpMYPzReG7",
      directionsNote: "1.2 km from Chettipalayam Main Road junction along South Coimbatore corridor.",
      approvalStatus: ApprovalStatus.RERA_REGISTERED,
      dtcpNo: "DTCP/CBE/DEV-0188",
      reraNo: "TN-RERA Pending Verification (Dev Sample)",
      reraVerifiedById: users["reviewer@starpromoters.local"].id,
      reraVerifiedAt: now,
      priceHeadline: "Plots from ₹6,25,000 per cent · 2 BHK Homes from ₹32,00,000",
      pricePerCentFromPaise: BigInt(62500000),
      pricePerCentToPaise: BigInt(72000000),
      rateEffectiveDate: now,
      inclusionsText: "Gated compound wall, 33 ft tar roads, drainage & avenue plantation.",
      extrasText: "Registration & stamp duty extra.",
      configurationPricesJson: [
        { option: "Plot", unit: "PER_CENT", fromRupees: 625000, toRupees: 720000, sizeRange: "3.50 to 5.50 cents" },
        { option: "1 BHK", unit: "PER_HOME", fromRupees: 3200000, toRupees: 3600000 },
        { option: "2 BHK", unit: "PER_HOME", fromRupees: 4800000, toRupees: 5200000 },
        { option: "Custom Villa", unit: "PER_HOME", fromRupees: 5600000, includesLandAndConstruction: true, note: "Includes 4-cent residential plot + custom RCC built-up villa" },
      ],
      highlights: [
        "Gated residential plots and 1/2 BHK custom homes",
        "1.2 km from L&T Bypass & Chettipalayam Main Road",
        "50+ legal & technical checks completed",
      ],
      featuredHome: true,
      launchReservationEnabled: false,
      emiEnabled: true,
      emiDefaultsJson: {
        referencePriceRupees: 4800000,
        downPaymentRupees: 800000,
        interestRatePercent: 0,
        termYears: 20,
      },
      emiEstimateNote: "Illustrative estimate for a ₹48 lakh 2 BHK home. Actual loan terms depend on the lender.",
      inventorySource: InventorySource.CMS,
      inventoryFreshnessHours: 24,
      inventoryConfirmedAt: now,
      inventoryConfirmedById: users["saleslead@starpromoters.local"].id,
      responsibleSalesUserId: users["saleslead@starpromoters.local"].id,
      totalPlots: 8,
      landAreaText: "4.85 Acres",
      seoTitle: "Star Heritage – Plots & Homes in Chettipalayam, Coimbatore | Star Promoters",
      seoDescription: "DTCP approved residential plots and 1/2 BHK custom homes in Chettipalayam, South Coimbatore.",
      publishedAt: now,
    },
  });

  const aditya = await prisma.project.upsert({
    where: { slug: "star-aditya-residency" },
    update: {
      inventoryConfirmedAt: now,
    },
    create: {
      slug: "star-aditya-residency",
      name: "Star Aditya Residency",
      promoterName: "Star Promoters and Town City Developers Pvt. Ltd.",
      stage: ProjectStage.CURRENT,
      publishState: PublishState.PUBLISHED,
      type: ProjectType.PLOTS,
      constructionStage: ConstructionStage.READY,
      area: "Kinathukadavu",
      city: "Coimbatore",
      address: "Kinathukadavu – Pollachi NH-83 Corridor, Coimbatore",
      mapLat: 10.8225,
      mapLng: 77.0184,
      mapPinUrl: "https://maps.app.goo.gl/F2HL46VLpMYPzReG7",
      directionsNote: "Direct access off Coimbatore–Pollachi Highway near Kinathukadavu bus stand.",
      approvalStatus: ApprovalStatus.RERA_REGISTERED,
      dtcpNo: "209/2018",
      reraNo: "TN-RERA/DEV-2018/0209",
      reraVerifiedAt: now,
      priceHeadline: "From ₹5,50,000 per cent",
      pricePerCentFromPaise: BigInt(55000000),
      pricePerCentToPaise: BigInt(62000000),
      rateEffectiveDate: now,
      inclusionsText: "Ready-to-build plots with blacktop roads and EB connection.",
      extrasText: "Registration charges extra at government actuals.",
      highlights: [
        "DTCP Approval No. 209/2018 — immediate registration ready",
        "400m from NH-83 Kinathukadavu highway",
        "Families already residing in surrounding plots",
      ],
      featuredHome: true,
      emiEnabled: true,
      emiDefaultsJson: {
        referencePriceRupees: 2200000,
        downPaymentRupees: 400000,
        interestRatePercent: 8.5,
        termYears: 15,
      },
      inventorySource: InventorySource.CMS,
      inventoryFreshnessHours: 24,
      inventoryConfirmedAt: now,
      totalPlots: 6,
      landAreaText: "3.20 Acres",
      seoTitle: "Star Aditya Residency – Plots in Kinathukadavu, Coimbatore | Star Promoters",
      publishedAt: now,
    },
  });

  // Additional real projects for Legal Register & Projects
  const additionalRegisterProjects = [
    { slug: "star-annai-garden", name: "Star Annai Garden", area: "Chettipalayam", dtcpNo: "151/2025", reraNo: null, stage: ProjectStage.UPCOMING, approvalStatus: ApprovalStatus.APPLIED },
    { slug: "star-metro-tranquil", name: "Star Metro Tranquil", area: "Pollachi", dtcpNo: "305/2023", reraNo: "TN/11/Layout/DEV/0305", stage: ProjectStage.UPCOMING, approvalStatus: ApprovalStatus.RERA_REGISTERED, launchReservationEnabled: true, expectedLaunchMonth: "January 2027" },
    { slug: "star-nexcity", name: "Star Nexcity", area: "Kinathukadavu", dtcpNo: "131/2025", reraNo: null, stage: ProjectStage.COMING_SOON, approvalStatus: ApprovalStatus.NOT_APPLIED },
    { slug: "star-crescent-othakalmandapam", name: "Star Crescent", area: "Othakalmandapam", dtcpNo: "DTCP/CBE/2023/1104", reraNo: "TN/11/Layout/2023/1104", stage: ProjectStage.COMPLETED, approvalStatus: ApprovalStatus.RERA_REGISTERED, yearSoldOut: 2024, homesBuilt: 19, totalPlots: 42 },
  ];

  for (const ap of additionalRegisterProjects) {
    await prisma.project.upsert({
      where: { slug: ap.slug },
      update: {},
      create: {
        slug: ap.slug,
        name: ap.name,
        area: ap.area,
        city: "Coimbatore",
        address: `${ap.area}, Coimbatore`,
        stage: ap.stage,
        publishState: PublishState.PUBLISHED,
        type: ProjectType.PLOTS,
        approvalStatus: ap.approvalStatus,
        dtcpNo: ap.dtcpNo,
        reraNo: ap.reraNo,
        expectedLaunchMonth: ap.expectedLaunchMonth ?? null,
        launchReservationEnabled: ap.launchReservationEnabled ?? false,
        yearSoldOut: ap.yearSoldOut ?? null,
        homesBuilt: ap.homesBuilt ?? null,
        totalPlots: ap.totalPlots ?? 0,
        highlights: [
          `DTCP Approved (${ap.dtcpNo})`,
          `Located in ${ap.area}, South Coimbatore corridor`,
        ],
        publishedAt: now,
      },
    });
  }

  // Unapproved coming soon area for Solavampalayam
  await prisma.project.upsert({
    where: { slug: "coming-soon-solavampalayam" },
    update: {},
    create: {
      slug: "coming-soon-solavampalayam",
      name: "Solavampalayam Future Corridor",
      stage: ProjectStage.COMING_SOON,
      publishState: PublishState.PUBLISHED,
      type: ProjectType.PLOTS,
      area: "Solavampalayam",
      city: "Coimbatore",
      address: "Solavampalayam, Coimbatore",
      approvalStatus: ApprovalStatus.NOT_APPLIED,
      highlights: [],
      publishedAt: now,
    },
  });

  // 6. Plots for Star Meridian (24 active plots including 8-plot 50x80 spatial ready block 1-8)
  if ((await prisma.plot.count({ where: { projectId: meridian.id } })) === 0) {
    const blockCoords = [
      { plotNo: "1", x: 0, y: 0, facing: FacingDirection.N, corner: true },
      { plotNo: "2", x: 50, y: 0, facing: FacingDirection.N, corner: false },
      { plotNo: "3", x: 100, y: 0, facing: FacingDirection.N, corner: false },
      { plotNo: "4", x: 150, y: 0, facing: FacingDirection.NE, corner: true },
      { plotNo: "5", x: 0, y: 80, facing: FacingDirection.S, corner: true },
      { plotNo: "6", x: 50, y: 80, facing: FacingDirection.S, corner: false },
      { plotNo: "7", x: 100, y: 80, facing: FacingDirection.S, corner: false },
      { plotNo: "8", x: 150, y: 80, facing: FacingDirection.SE, corner: true },
    ];
    for (const b of blockCoords) {
      await prisma.plot.create({
        data: {
          projectId: meridian.id,
          plotNo: b.plotNo,
          phase: "Phase 1",
          sizeCents: 9.18,
          sizeSqft: 4000,
          facing: b.facing,
          roadWidthFt: 40,
          corner: b.corner,
          pricePerCentPaise: BigInt(60000000),
          totalPricePaise: BigInt(550800000),
          status: PlotStatus.AVAILABLE,
          geometryJson: {
            block: "Site #21",
            unit: "ft",
            shapes: [{ kind: "rect", x: b.x, y: b.y, width: 50, height: 80 }],
          },
        },
      });
    }

    const extraMeridian: Array<[string, number, FacingDirection, number, boolean, number, PlotStatus]> = [
      ["9", 3.5, FacingDirection.E, 30, false, 550000, PlotStatus.AVAILABLE],
      ["10", 4.0, FacingDirection.E, 30, false, 600000, PlotStatus.AVAILABLE],
      ["11", 4.25, FacingDirection.N, 30, false, 620000, PlotStatus.BOOKED],
      ["12", 5.0, FacingDirection.NE, 40, true, 680000, PlotStatus.SOLD],
      ["13", 3.75, FacingDirection.W, 30, false, 550000, PlotStatus.AVAILABLE],
      ["14", 4.5, FacingDirection.E, 30, false, 600000, PlotStatus.AVAILABLE],
      ["15", 4.0, FacingDirection.N, 30, false, 620000, PlotStatus.ON_HOLD],
      ["16", 5.5, FacingDirection.NW, 40, true, 660000, PlotStatus.SOLD],
      ["17", 3.25, FacingDirection.S, 30, false, 550000, PlotStatus.AVAILABLE],
      ["18", 4.0, FacingDirection.E, 30, false, 600000, PlotStatus.BOOKED],
      ["19", 4.5, FacingDirection.N, 30, false, 620000, PlotStatus.BOOKED],
      ["20", 5.0, FacingDirection.SE, 40, true, 650000, PlotStatus.SOLD],
      ["21", 4.0, FacingDirection.E, 30, false, 600000, PlotStatus.AVAILABLE],
      ["22", 4.2, FacingDirection.N, 30, false, 610000, PlotStatus.AVAILABLE],
      ["23", 3.8, FacingDirection.W, 30, false, 560000, PlotStatus.SOLD],
      ["24", 4.8, FacingDirection.NE, 40, true, 680000, PlotStatus.AVAILABLE],
    ];
    for (const [plotNo, cents, facing, road, corner, rate, status] of extraMeridian) {
      await prisma.plot.create({
        data: {
          projectId: meridian.id,
          plotNo,
          phase: "Phase 2",
          sizeCents: cents,
          sizeSqft: Number((cents * 435.6).toFixed(2)),
          facing,
          roadWidthFt: road,
          corner,
          pricePerCentPaise: BigInt(rate * 100),
          totalPricePaise: BigInt(Math.round(cents * rate) * 100),
          status,
        },
      });
    }
  }

  // Plots for Star Aditya Residency & Star Heritage
  if ((await prisma.plot.count({ where: { projectId: aditya.id } })) === 0) {
    const aSpecs: Array<[string, number, FacingDirection, number, boolean, number, PlotStatus]> = [
      ["25", 3.5, FacingDirection.E, 30, false, 550000, PlotStatus.AVAILABLE],
      ["26", 4.0, FacingDirection.N, 30, false, 580000, PlotStatus.AVAILABLE],
      ["27", 4.5, FacingDirection.E, 30, false, 580000, PlotStatus.AVAILABLE],
      ["28", 4.5, FacingDirection.NE, 40, true, 620000, PlotStatus.BOOKED],
      ["29", 3.75, FacingDirection.W, 30, false, 550000, PlotStatus.SOLD],
      ["30", 5.0, FacingDirection.S, 30, false, 570000, PlotStatus.ON_HOLD],
    ];
    for (const [plotNo, cents, facing, road, corner, rate, status] of aSpecs) {
      await prisma.plot.create({
        data: {
          projectId: aditya.id,
          plotNo,
          phase: "Phase I",
          sizeCents: cents,
          sizeSqft: Number((cents * 435.6).toFixed(2)),
          facing,
          roadWidthFt: road,
          corner,
          pricePerCentPaise: BigInt(rate * 100),
          totalPricePaise: BigInt(Math.round(cents * rate) * 100),
          status,
        },
      });
    }
  }

  if ((await prisma.plot.count({ where: { projectId: heritage.id } })) === 0) {
    const hSpecs: Array<[string, UnitCategory, PricingUnit, number, FacingDirection, number, PlotStatus]> = [
      ["H-1", UnitCategory.PLOT, PricingUnit.PER_CENT, 4.0, FacingDirection.E, 625000, PlotStatus.AVAILABLE],
      ["H-2", UnitCategory.PLOT, PricingUnit.PER_CENT, 4.5, FacingDirection.N, 650000, PlotStatus.AVAILABLE],
      ["H-3", UnitCategory.APARTMENT_2BHK, PricingUnit.PER_HOME, 3.5, FacingDirection.E, 4800000, PlotStatus.AVAILABLE],
      ["H-4", UnitCategory.APARTMENT_2BHK, PricingUnit.PER_HOME, 3.5, FacingDirection.N, 4950000, PlotStatus.BOOKED],
      ["H-5", UnitCategory.CUSTOM_VILLA, PricingUnit.PER_HOME, 4.0, FacingDirection.NE, 5600000, PlotStatus.AVAILABLE],
      ["H-6", UnitCategory.APARTMENT_1BHK, PricingUnit.PER_HOME, 3.0, FacingDirection.E, 3200000, PlotStatus.SOLD],
      ["H-7", UnitCategory.PLOT, PricingUnit.PER_CENT, 5.0, FacingDirection.W, 640000, PlotStatus.AVAILABLE],
      ["H-8", UnitCategory.PLOT, PricingUnit.PER_CENT, 4.2, FacingDirection.S, 625000, PlotStatus.ON_HOLD],
    ];
    for (const [plotNo, cat, unit, cents, facing, rate, status] of hSpecs) {
      const totalRs = unit === PricingUnit.PER_CENT ? Math.round(cents * rate) : rate;
      await prisma.plot.create({
        data: {
          projectId: heritage.id,
          plotNo,
          phase: "Phase II",
          unitCategory: cat,
          pricingUnit: unit,
          sizeCents: cents,
          sizeSqft: Number((cents * 435.6).toFixed(2)),
          facing,
          roadWidthFt: 33,
          corner: plotNo === "H-5",
          pricePerCentPaise: BigInt(rate * 100),
          totalPricePaise: BigInt(totalRs * 100),
          status,
        },
      });
    }
  }

  // 7. Connectivity Places
  await prisma.projectPlace.deleteMany({});
  await prisma.projectPlace.createMany({
    data: [
      { projectId: meridian.id, category: PlaceCategory.ROAD, name: "L&T Coimbatore Bypass (NH-544)", distanceKm: 1.2, driveMinutes: 3, directions: "Direct arterial connectivity to Salem, Palakkad & Airport", checkedOn: now, displayOrder: 1 },
      { projectId: meridian.id, category: PlaceCategory.ROAD, name: "Trichy Road (NH-81) Sulur Junction", distanceKm: 5.5, driveMinutes: 10, checkedOn: now, displayOrder: 2 },
      { projectId: meridian.id, category: PlaceCategory.LANDMARK, name: "Pappampatti Industrial Park", distanceKm: 1.8, driveMinutes: 4, checkedOn: now, displayOrder: 1 },
      { projectId: meridian.id, category: PlaceCategory.SCHOOL, name: "RVS Matriculation & Engineering Campus", distanceKm: 4.2, driveMinutes: 9, checkedOn: now, displayOrder: 1 },
      { projectId: meridian.id, category: PlaceCategory.HOSPITAL, name: "KMCH Sulur Multi-Specialty Center", distanceKm: 6.4, driveMinutes: 12, checkedOn: now, displayOrder: 1 },
      { projectId: heritage.id, category: PlaceCategory.ROAD, name: "Chettipalayam – Pollachi Main Road", distanceKm: 0.6, driveMinutes: 2, checkedOn: now, displayOrder: 1 },
      { projectId: heritage.id, category: PlaceCategory.SCHOOL, name: "Karpagam Academy of Higher Education", distanceKm: 4.5, driveMinutes: 10, checkedOn: now, displayOrder: 1 },
      { projectId: heritage.id, category: PlaceCategory.HOSPITAL, name: "Karpagam Medical College Hospital", distanceKm: 5.0, driveMinutes: 11, checkedOn: now, displayOrder: 1 },
      { projectId: aditya.id, category: PlaceCategory.ROAD, name: "NH-83 Coimbatore–Pollachi Highway", distanceKm: 0.4, driveMinutes: 2, checkedOn: now, displayOrder: 1 },
      { projectId: aditya.id, category: PlaceCategory.LANDMARK, name: "Kinathukadavu Bus Stand", distanceKm: 1.5, driveMinutes: 4, checkedOn: now, displayOrder: 1 },
    ],
  });

  // 8. Media Items using 100% REAL authentic images downloaded from starpromoterscbe.com
  await prisma.mediaItem.deleteMany({});
  const coverMeridian = await prisma.mediaItem.create({
    data: {
      type: MediaType.PHOTO,
      url: "/images/authentic/star-hi-tech-city-DZAmVk3J.jpg",
      category: "Site Photos",
      projectId: meridian.id,
      tags: ["home", "site", "snapshot"],
      caption: "Star Meridian gated community aerial avenue & ready infrastructure — Pappampatti",
      altText: "Star Meridian aerial layout view at Pappampatti",
      kind: MediaKind.ACTUAL,
      capturedOn: now,
      displayOrder: 1,
    },
  });
  const videoMeridian = await prisma.mediaItem.create({
    data: {
      type: MediaType.VIDEO,
      url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      youtubeId: "dQw4w9WgXcQ",
      thumbnailUrl: "/images/authentic/hero-card-bg-CBW7ZetO.jpg",
      category: "Site Photos",
      projectId: meridian.id,
      tags: ["snapshot"],
      caption: "30-second aerial & entrance walkthrough of Star Meridian",
      altText: "Star Meridian walkthrough video",
      kind: MediaKind.ACTUAL,
      capturedOn: now,
      displayOrder: 0,
    },
  });
  const coverHeritage = await prisma.mediaItem.create({
    data: {
      type: MediaType.PHOTO,
      url: "/images/authentic/Completed-and-occupied-layout-Dl8sKkeX.png",
      category: "Site Photos",
      projectId: heritage.id,
      tags: ["home", "site", "snapshot"],
      caption: "Star Heritage occupied community & villa plots — Chettipalayam corridor",
      altText: "Star Heritage Chettipalayam occupied layout",
      kind: MediaKind.ACTUAL,
      capturedOn: now,
      displayOrder: 1,
    },
  });
  const coverAditya = await prisma.mediaItem.create({
    data: {
      type: MediaType.PHOTO,
      url: "/images/authentic/reason-03-location-0bDWvi2q.jpg",
      category: "Site Photos",
      projectId: aditya.id,
      tags: ["home", "site", "snapshot"],
      caption: "Star Aditya Residency developed avenue & plots — Kinathukadavu NH-83 corridor",
      altText: "Star Aditya Residency Kinathukadavu entrance",
      kind: MediaKind.ACTUAL,
      capturedOn: now,
      displayOrder: 1,
    },
  });

  // Also ensure upcoming & completed showcase projects have real photography
  const [annaiProj, metroProj, crescentProj] = await Promise.all([
    prisma.project.findUnique({ where: { slug: "star-annai-garden" } }),
    prisma.project.findUnique({ where: { slug: "star-metro-tranquil" } }),
    prisma.project.findUnique({ where: { slug: "star-crescent-othakalmandapam" } }),
  ]);

  if (annaiProj) {
    const m = await prisma.mediaItem.create({
      data: {
        type: MediaType.PHOTO,
        url: "/images/authentic/star-annai-garden-CEHhlp0t.png",
        category: "Site Photos",
        projectId: annaiProj.id,
        tags: ["site"],
        caption: "Star Annai Garden — Upcoming DTCP 151/2025 enclave at Chettipalayam",
        altText: "Star Annai Garden identity",
        kind: MediaKind.ILLUSTRATION,
        capturedOn: now,
        displayOrder: 1,
      },
    });
    await prisma.project.update({ where: { id: annaiProj.id }, data: { coverMediaId: m.id } });
  }
  if (metroProj) {
    const m = await prisma.mediaItem.create({
      data: {
        type: MediaType.PHOTO,
        url: "/images/authentic/star-metro-tranquil-BICqVYhZ.png",
        category: "Site Photos",
        projectId: metroProj.id,
        tags: ["site"],
        caption: "Star Metro Tranquil — Upcoming RERA-registered Pollachi corridor layout",
        altText: "Star Metro Tranquil Pollachi",
        kind: MediaKind.ILLUSTRATION,
        capturedOn: now,
        displayOrder: 1,
      },
    });
    await prisma.project.update({ where: { id: metroProj.id }, data: { coverMediaId: m.id } });
  }
  if (crescentProj) {
    const m = await prisma.mediaItem.create({
      data: {
        type: MediaType.PHOTO,
        url: "/images/authentic/journey-card-6-Bf7jJXVa.jpg",
        category: "Site Photos",
        projectId: crescentProj.id,
        tags: ["site", "Handovers"],
        caption: "Star Crescent — Sold out & occupied gated community at Othakalmandapam",
        altText: "Star Crescent completed community",
        kind: MediaKind.ACTUAL,
        capturedOn: now,
        displayOrder: 1,
      },
    });
    await prisma.project.update({ where: { id: crescentProj.id }, data: { coverMediaId: m.id } });
  }

  await prisma.project.update({ where: { id: meridian.id }, data: { coverMediaId: coverMeridian.id, snapshotVideoMediaId: videoMeridian.id } });
  await prisma.project.update({ where: { id: heritage.id }, data: { coverMediaId: coverHeritage.id } });
  await prisma.project.update({ where: { id: aditya.id }, data: { coverMediaId: coverAditya.id } });

  // Additional snapshot & media items (5+ snapshot photos for Meridian + consented testimonials + real gallery photos)
  await prisma.mediaItem.createMany({
    data: [
      { type: MediaType.PHOTO, url: "/images/authentic/DTCP-and-RERA-Registered-C8WEFboA.png", category: "Site Photos", projectId: meridian.id, tags: ["snapshot"], caption: "DTCP 118/2026 & 173/2026 title verification & layout compliance", altText: "DTCP layout verification", kind: MediaKind.ACTUAL, capturedOn: now, displayOrder: 2 },
      { type: MediaType.PHOTO, url: "/images/authentic/reason-03-location-0bDWvi2q.jpg", category: "Site Photos", projectId: meridian.id, tags: ["snapshot"], caption: "Connected 40 ft blacktop carriageway off L&T Bypass", altText: "Connected internal road", kind: MediaKind.ACTUAL, capturedOn: now, displayOrder: 3 },
      { type: MediaType.PHOTO, url: "/images/authentic/region-connectivity-C2eOOD1Z.webp", category: "Site Photos", projectId: meridian.id, tags: ["snapshot"], caption: "South Coimbatore strategic corridor & regional connectivity overview", altText: "Coimbatore corridor map", kind: MediaKind.ILLUSTRATION, capturedOn: now, displayOrder: 4 },
      { type: MediaType.PHOTO, url: "/images/authentic/Completed-and-occupied-layout-Dl8sKkeX.png", category: "Site Photos", projectId: meridian.id, tags: ["snapshot"], caption: "Occupied home & ready-to-build plotted infrastructure benchmark", altText: "Occupied community", kind: MediaKind.ACTUAL, capturedOn: now, displayOrder: 5 },
      { type: MediaType.PHOTO, url: "/images/authentic/star-landmark-layout.jpg", category: "Site Photos", projectId: meridian.id, tags: ["snapshot"], caption: "Demarcated layout survey & avenue alignment", altText: "Site layout plan view", kind: MediaKind.ILLUSTRATION, capturedOn: now, displayOrder: 6 },
      { type: MediaType.PHOTO, url: "/images/authentic/reason-01-approvals--w35Yt_8.jpg", category: "Events", projectId: meridian.id, tags: ["team", "events"], caption: "Documentation inspection & client consultation at Pappampatti", altText: "Client document consultation", kind: MediaKind.ACTUAL, capturedOn: now, displayOrder: 7 },
      {
        type: MediaType.PHOTO,
        url: "/images/authentic/journey-card-3-oUrpdV-V.jpg",
        category: "Customer Stories",
        projectId: meridian.id,
        tags: ["home", "Customer Stories"],
        caption: "Subramanian & Family, Pollachi — 'Every EC, patta and DTCP paper was shared upfront before we paid a single rupee.'",
        altText: "Homeowner family story at Star Promoters community",
        description: "Verified buyer handover testimonial",
        kind: MediaKind.ACTUAL,
        capturedOn: now,
        displayOrder: 1,
        consentId: "CONSENT-2026-001",
        consentRecordedAt: now,
      },
      {
        type: MediaType.PHOTO,
        url: "/images/authentic/journey-card-4-CSLhwbeV.jpg",
        category: "Customer Stories",
        projectId: heritage.id,
        tags: ["home", "Customer Stories"],
        caption: "Kavitha M., Coimbatore — 'Transparent pricing and one dedicated executive stayed with us till sub-registrar registration.'",
        altText: "Completed villa home handover",
        description: "Verified buyer handover testimonial",
        kind: MediaKind.ACTUAL,
        capturedOn: now,
        displayOrder: 2,
        consentId: "CONSENT-2026-002",
        consentRecordedAt: now,
      },
      {
        type: MediaType.PHOTO,
        url: "/images/authentic/reason-06-after-sale-FKl83a4h.jpg",
        category: "Handovers",
        projectId: aditya.id,
        tags: ["home", "Handovers"],
        caption: "Senthil & Priya, Kinathukadavu — 'Live online plot availability matched the site office register plot-for-plot.'",
        altText: "Plot handover consultation with buyers",
        description: "Verified buyer handover testimonial",
        kind: MediaKind.ACTUAL,
        capturedOn: now,
        displayOrder: 3,
        consentId: "CONSENT-2026-003",
        consentRecordedAt: now,
      },
    ],
  });

  // 9. Public Documents
  await prisma.document.deleteMany({});
  await prisma.document.createMany({
    data: [
      { projectId: meridian.id, category: DocumentCategory.PROJECT_BROCHURE, publicTitle: "Star Meridian Official Project Brochure", fileUrl: "/api/documents/sample/star-meridian-brochure.pdf", revisionDate: now, isPublic: true, showOnSite: true },
      { projectId: meridian.id, category: DocumentCategory.LAYOUT_OR_FLOOR_PLAN, publicTitle: "DTCP 118/2026 & 173/2026 Approved Layout Plan", fileUrl: "/api/documents/sample/star-meridian-layout.pdf", revisionDate: now, isPublic: true, showOnSite: true },
      { projectId: meridian.id, category: DocumentCategory.APPROVAL_DOCUMENT, publicTitle: "DTCP Approval & Title Scrutiny Summary", fileUrl: "/api/documents/sample/star-meridian-approvals.pdf", revisionDate: now, isPublic: true, showOnSite: true },
      { projectId: heritage.id, category: DocumentCategory.PROJECT_BROCHURE, publicTitle: "Star Heritage Plots & Custom Homes Brochure", fileUrl: "/api/documents/sample/star-heritage-brochure.pdf", revisionDate: now, isPublic: true, showOnSite: true },
      { projectId: aditya.id, category: DocumentCategory.LAYOUT_OR_FLOOR_PLAN, publicTitle: "Star Aditya Residency DTCP 209/2018 Layout", fileUrl: "/api/documents/sample/star-aditya-layout.pdf", revisionDate: now, isPublic: true, showOnSite: true },
    ],
  });

  // 10. Sample Confirmed Online Reservation so /reservation/[ref] receipt can be previewed immediately
  if ((await prisma.reservation.count()) === 0) {
    const plot11 = await prisma.plot.findFirst({ where: { projectId: meridian.id, plotNo: "11" } });
    const resPaidAt = new Date(Date.now() - 86400000);
    const res1 = await prisma.reservation.create({
      data: {
        ref: "SP-RES-2026-00101",
        type: ReservationType.PLOT,
        projectId: meridian.id,
        plotId: plot11?.id,
        buyerName: "Karthik Natarajan",
        buyerMobile: "+971504411223",
        buyerEmail: "karthik.dubai@example.com",
        buyerCity: "Dubai",
        buyerCountry: "UAE",
        nri: true,
        amountPaise: BigInt(1000000),
        status: ReservationStatus.BOOKED,
        termsVersionId: termsV1.id,
        termsAcceptedAt: resPaidAt,
        paidAt: resPaidAt,
        validUntil: new Date(resPaidAt.getTime() + 5 * 86400000),
      },
    });
    await prisma.payment.create({
      data: {
        reservationId: res1.id,
        gatewayOrderId: "order_sp_seed_00101",
        gatewayPaymentId: "pay_sp_seed_00101",
        method: "UPI_NRE",
        amountPaise: BigInt(1000000),
        status: PaymentStatus.CAPTURED,
        signatureVerified: true,
      },
    });
  }

  console.log("Phase 01 Public Website seed completed cleanly!");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
