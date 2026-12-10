# Existing Website Audit (`https://starpromoterscbe.com/`) & PRD v1.1 Reconciliation

Audited live on **10 Dec 2026** across 21 HTTP-200 routes including `/`, `/about`, `/about/our-journey`, `/about/legal-approval-process`, `/projects`, `/projects/current`, `/projects/completed`, `/projects/upcoming`, `/media`, `/channel-partners`, `/careers`, `/contact`, `/testimonials`, `/blog`, `/site-visit`, `/membership`, and `/links`.

## 1. Authentic Brand & Business Assets Extracted

- **Legal Entity**: Star Promoters and Town City Developers Pvt. Ltd.
- **Founder & CEO**: Venkatesan. P (*"Never sell a plot whose documents you would not accept for your own family."*)
- **Head Office**: Pothanur, Chettipalayam Road, Coimbatore, Tamil Nadu (`Mon – Sat: 9:30 AM – 6:30 PM · Sun by appointment`)
- **Phone / Helpline**: `75027 51555` (`admin@starpromoters.in`)
- **Official Links**: Instagram (`@starpromoterscbe`), YouTube (`@starpromoterscbe`), Google Maps pin, TN DTCP (`tcp.tn.gov.in`), TN-RERA (`rera.tn.gov.in`)
- **Official Logo & Visual Assets**: Extracted `logo-white.png`, 6 journey milestone visuals (`journey-01.jpg` to `journey-06.jpg`), and 6 buyer-reason photographs (`reason-01-approvals.jpg` to `reason-06-after-sale.jpg`) into `apps/website/public/images/`.
- **Six Journey Milestones**: `2012–2014 The Beginning` -> `2015–2016 Chettipalayam Corridor` -> `2017–2018 Podanur & Kinathukadavu (Star Heritage Era)` -> `2019–2021 Home Construction (550+ Homes)` -> `2022–2024 Systems & Compliance` -> `2025–Today Star Meridian & 65+ Projects`.
- **Current Openings on Careers**: `Business Development Manager`, `Telecaller`, `HR Executive`.

## 2. Critical Limitations Observed on Live Site & Fixed in Redesign

1. **Live API Outage (HTTP 502)**: Live `/shop-api/records` fails across `/projects`, `/projects/star-meridian`, `/blog`, and `/membership/apply`, leaving buyer project discovery empty. Replaced with authoritative local PostgreSQL + Prisma API (`/api/projects`, `/api/projects/[slug]/plots`).
2. **Above-the-Fold Scroll-Reveal Bugs**: Live `/careers`, `/channel-partners`, and `/about/our-journey` hide hero text/headings until scroll, producing blank initial screens. Fixed with immediate SSR rendering and subtle one-shot motion.
3. **Desktop Header Hidden at Top**: Live header collapses into a hamburger at scroll=0. Fixed with permanent desktop navigation matching PRD Section 7.
4. **3D Spinning Coin Logo & Overlapping Floating Pills**: Replaced spinning logo with crisp static emblem and fixed sticky mobile bottom bar (`Call` + `WhatsApp`).
5. **Broken Contrast on Legal Headers & Raw Media Filenames**: Corrected WCAG AA contrast across all Navy/Gold/White pairings and cleaned media captions.

## 3. Documented Discrepancies (Existing Site vs. PRD v1.1)

| Area | Existing Site (`starpromoterscbe.com`) | PRD v1.1 (Authoritative) | Resolution Applied |
| :--- | :--- | :--- | :--- |
| **Brand Palette** | `#003A82` royal blue | `#0F2C4F` Navy + `#B8923D` Gold + `#2D3748` Charcoal + `#F7FAFC` | Implemented PRD v1.1 palette across all tokens and components |
| **Stats Consistency** | `13+ Years`, `4,000+ Families`, `21 completed` vs `65+` | `14+ Years`, `4,065 Families`, `40 lakh+ Sq.ft`, `65+ Projects`, `550+ Homes`, `100% DTCP & RERA`, `Zero Litigations` | Uses PRD v1.1 Section 6 canonical numbers stored in `SiteSetting` |
| **Hero Headline** | Tamil hero headline + autoplay video | `"Clear Title. Zero Litigation. 14 Years."` + single photo (no slider) | Implemented PRD v1.1 Hero; preserved Tamil copy toggle inside Our Journey |
| **Referral Membership** | `/membership` portal links in nav & banner | Explicitly Out of Scope in Phase 1 (deferred to Phase 2) | Excluded from Phase 1 navigation per PRD Section 5 |
| **Star Meridian Details** | Journey page: Pappampatti, 6 acres, 81 sites, DTCP `118/2026` & `173/2026`, RERA `Applied` | PRD notes `Star Meridian` & `Star Heritage` RERA numbers pending verification (`noindex` until verified) | Seeded authentic DTCP numbers (`118/2026`, `173/2026`), kept `seo_config.allowIndexing = false` until final TN-RERA verification |
| **WhatsApp Number** | Footer displays `75022 51555` for WhatsApp & `75027 51555` for Phone | PRD Open Item W2 flags verifying whether Meta WhatsApp flow runs on `75027 51555` or another number | Configurable in `SiteSetting.company_facts.whatsappNumber` (defaults to `917502751555`, discrepancy flagged in Decision Log) |
