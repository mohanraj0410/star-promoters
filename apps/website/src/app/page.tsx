import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileCheck2,
  Hammer,
  IndianRupee,
  Landmark,
  PhoneCall,
  Quote,
  ShieldCheck,
} from "lucide-react";
import { FounderVideoSection } from "../components/FounderVideoSection";
import { FinalCtaButtons, HeroCtaButtons } from "../components/HomeCtaButtons";
import { JourneyTimeline } from "../components/JourneyTimeline";
import { ProjectCard } from "../components/ProjectCard";
import { TrustStatsStrip } from "../components/TrustStatsStrip";
import { fetchPublicMedia, fetchPublicProjects, fetchPublicSettings } from "../services/public-api";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, featuredRes, mediaRes] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicProjects({ featured: true }).catch(() => ({
      projects: [],
      comingSoonAreas: [],
      comingSoonBanner: null,
    })),
    fetchPublicMedia({ tag: "home" }).catch(() => ({ items: [] })),
  ]);

  const facts = settings.companyFacts;
  const stats = settings.homepageStats?.items || [];
  const featuredProjects = featuredRes.projects.slice(0, 3);
  const testimonials = mediaRes.items
    .filter((m) => m.category === "Customer Stories" || m.category === "Handovers")
    .slice(0, 3);

  const whyReasons = [
    {
      index: "01",
      icon: FileCheck2,
      title: "Clear Title Verification",
      proof:
        "50+ legal checks covering parent deed chain, Encumbrance Certificate, Patta/Chitta, and advocate title opinion provided before token payment.",
      image: "/images/authentic/reason-01-approvals--w35Yt_8.jpg",
    },
    {
      index: "02",
      icon: ShieldCheck,
      title: "Approvals Shown Publicly",
      proof:
        "DTCP & TN-RERA registration numbers published openly on every project page and our public Legal & Approval Register.",
      image: "/images/authentic/DTCP-and-RERA-Registered-C8WEFboA.png",
    },
    {
      index: "03",
      icon: Hammer,
      title: "Ready-to-Build Infrastructure",
      proof:
        "Completed 30–40 ft blacktop internal roads, stormwater drains, compound walls, demarcated corner stones, and EB poles.",
      image: "/images/authentic/reason-03-location-0bDWvi2q.jpg",
    },
    {
      index: "04",
      icon: IndianRupee,
      title: "Transparent Per-Cent Pricing",
      proof:
        "One open rate per cent across site office and website. Zero hidden floor-rise or undisclosed booking surcharges.",
      image: "/images/authentic/reason-02-pricing-Da4C2gQl.jpg",
    },
    {
      index: "05",
      icon: Landmark,
      title: "Sub-Registrar & Patta Support",
      proof:
        "Dedicated in-house documentation executives guide sale agreement execution, sub-registrar registration, and patta mutation.",
      image: "/images/authentic/reason-06-after-sale-FKl83a4h.jpg",
    },
    {
      index: "06",
      icon: PhoneCall,
      title: "One Dedicated Relationship Desk",
      proof:
        "Speak directly with our Pothanur head office desk on 75027 51555 from your first site visit through post-registration handover.",
      image: "/images/authentic/reason-05-support-B1vieq_O.jpg",
    },
  ];

  return (
    <div className="bg-white">
      {/* H1: Architectural Full-Bleed Hero Banner (Single Real Drone Photo, Zero Carousel) */}
      <section className="relative overflow-hidden bg-[#091D36] text-white">
        <div className="absolute inset-0">
          <img
            src={facts.heroImageUrl || "/images/authentic/star-hi-tech-city-DZAmVk3J.jpg"}
            alt="Star Promoters DTCP & RERA approved residential layout aerial view in Coimbatore"
            className="h-full w-full object-cover object-center opacity-50"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#091D36]/96 via-[#0F2C4F]/86 to-[#0F2C4F]/35"
          />
        </div>

        <div className="container-editorial relative py-16 sm:py-24 lg:py-32">
          <div className="max-w-3xl space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-10 bg-[#B8923D]" aria-hidden="true" />
              <p className="eyebrow-gold">South Coimbatore · Trusted Since 2012</p>
            </div>

            <h1 className="text-4xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[58px]">
              Clear Title. Zero Litigation. 14 Years.
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-[#E2E8F0] sm:text-lg">
              Every plotted community DTCP &amp; RERA approved. 4,065 families hold their land
              without a single dispute. Explore live site-office plot availability, verified approval
              numbers, and open per-cent pricing across South Coimbatore.
            </p>

            <HeroCtaButtons />

            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-white/15 pt-5 text-xs text-[#CBD5E0] sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#B8923D]" />
                Plots from ₹5.50 lakh · Homes from ₹32 lakh
              </span>
              <span className="inline-flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#B8923D]" />
                Direct Online ₹10,000 Plot Reservation
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* H2: Editorial Trust Metrics Band (Hairline Divider Strip — zero card clutter) */}
      <TrustStatsStrip items={stats} />

      {/* H3: Featured Current Projects (Real Photography + Crisp Data Rows) */}
      <section className="py-20 lg:py-24">
        <div className="container-editorial">
          <div className="flex flex-col justify-between gap-6 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#B8923D]" aria-hidden="true" />
                <p className="eyebrow-gold">Live Plot Availability</p>
              </div>
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F] sm:text-3xl lg:text-[34px]">
                Featured Current Projects
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#4A5568]">
                Inspect plot sizes in cents and sq.ft, facing, internal road widths, and real-time
                site-office availability before scheduling your visit.
              </p>
            </div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 whitespace-nowrap border-b border-[#0F2C4F] pb-1 text-sm font-semibold text-[#0F2C4F] transition-colors hover:border-[#B8923D] hover:text-[#B8923D]"
            >
              <span>View all projects</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featuredProjects.map((proj) => (
              <ProjectCard key={proj.id} project={proj} />
            ))}
          </div>
        </div>
      </section>

      {/* H4: Founder Message (Editorial Composition + On-demand Video) */}
      <FounderVideoSection
        founderName={facts.founderName || "Venkatesan. P"}
        founderTitle={facts.founderTitle || "Founder and CEO of Star Promoters"}
        founderQuote={
          (facts as { founderQuote?: string }).founderQuote ||
          "Never sell a plot whose documents you would not accept for your own family."
        }
        youtubeId={facts.founderVideoYoutubeId || "dQw4w9WgXcQ"}
        thumbnailUrl={
          facts.founderVideoThumbnailUrl || "/images/authentic/hero-card-bg-CBW7ZetO.jpg"
        }
      />

      {/* H5: Why Star Promoters — Editorial Asymmetric Proof Ledger */}
      <section className="py-20 lg:py-24">
        <div className="container-editorial">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
            {/* Left Anchor Column (5 cols) */}
            <div className="space-y-6 lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#B8923D]" aria-hidden="true" />
                <p className="eyebrow-gold">Buyer-First Transparency</p>
              </div>
              <h2 className="text-2xl font-bold leading-tight tracking-[-0.02em] text-[#0F2C4F] sm:text-3xl lg:text-[34px]">
                Why Coimbatore Families Choose Star Promoters
              </h2>
              <p className="text-sm leading-relaxed text-[#4A5568] sm:text-base">
                Buying residential land is a generational commitment. Every pledge listed beside
                this photograph can be verified on original paper records before a single rupee
                changes hands.
              </p>
              <div className="overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-[#0F2C4F]">
                <img
                  src="/images/authentic/Completed-and-occupied-layout-Dl8sKkeX.png"
                  alt="Completed and occupied Star Promoters residential community in Coimbatore"
                  className="aspect-[4/3] w-full object-cover"
                  loading="lazy"
                />
                <div className="bg-[#0F2C4F] px-5 py-3.5 text-xs text-[#CBD5E0]">
                  <span className="font-semibold text-white">550+ Homes Built &amp; Occupied</span>{" "}
                  · Delivered infrastructure across South Coimbatore corridors
                </div>
              </div>
            </div>

            {/* Right 6-Point Numbered Architectural Ledger (7 cols) */}
            <div className="divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] lg:col-span-7">
              {whyReasons.map((reason) => {
                const Icon = reason.icon;
                return (
                  <div
                    key={reason.index}
                    className="grid gap-4 py-6 sm:grid-cols-12 sm:items-center"
                  >
                    <div className="flex items-center gap-3 sm:col-span-5">
                      <span className="tabular-metrics text-xs font-bold tracking-[0.14em] text-[#B8923D]">
                        {reason.index}
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[4px] bg-[#0F2C4F] text-[#B8923D]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="text-base font-bold text-[#0F2C4F]">{reason.title}</h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#4A5568] sm:col-span-5">
                      {reason.proof}
                    </p>
                    <div className="hidden overflow-hidden rounded-[4px] border border-[#E2E8F0] sm:col-span-2 sm:block">
                      <img
                        src={reason.image}
                        alt={reason.title}
                        className="aspect-[4/3] w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* H6: Deep Navy Legal & Approvals Verification Band */}
      <section className="border-y border-[#1B3F6B] bg-[#0F2C4F] py-16 text-white">
        <div className="container-editorial">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-3 lg:col-span-8">
              <div className="flex items-center gap-3">
                <Award className="h-4 w-4 text-[#B8923D]" />
                <p className="eyebrow-gold">50+ Legal &amp; Technical Checks Per Site</p>
              </div>
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-white sm:text-3xl">
                Every DTCP &amp; RERA approval number published openly.
              </h2>
              <p className="max-w-2xl text-sm leading-relaxed text-[#CBD5E0]">
                Verify parent deed continuity, 30-year Encumbrance Certificates, official DTCP
                layout approvals, and TN-RERA status online before scheduling your site visit.
              </p>
            </div>
            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/legal-approvals"
                className="inline-flex min-h-[50px] items-center gap-2.5 rounded-[4px] bg-[#B8923D] px-6 py-3 text-sm font-semibold text-[#0F2C4F] transition-colors hover:bg-[#C6A04B]"
              >
                <span>Open Legal &amp; Approval Register</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* H7: Illustrated Company Journey Timeline (Seed -> Beyond + English/Tamil) */}
      <section className="border-b border-[#E2E8F0] bg-[#F7FAFC] py-20 lg:py-24">
        <div className="container-editorial">
          <div className="mb-8 max-w-2xl">
            <div className="mb-2 flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#B8923D]" aria-hidden="true" />
              <p className="eyebrow-gold">2012 → 2026</p>
            </div>
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F] sm:text-3xl lg:text-[34px]">
              From One Dot to 65+ Trusted Communities
            </h2>
          </div>
          <JourneyTimeline compact showTamilToggle={true} />
        </div>
      </section>

      {/* H8: Verified Homeowners Editorial Strip */}
      <section className="bg-white py-20 lg:py-24">
        <div className="container-editorial">
          <div className="flex flex-col justify-between gap-6 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#B8923D]" aria-hidden="true" />
                <p className="eyebrow-gold">Verified Homeowners</p>
              </div>
              <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F] sm:text-3xl lg:text-[34px]">
                Stories from Star Promoters Families
              </h2>
            </div>
            <Link
              href="/media"
              className="inline-flex items-center gap-2 border-b border-[#0F2C4F] pb-1 text-sm font-semibold text-[#0F2C4F] transition-colors hover:border-[#B8923D] hover:text-[#B8923D]"
            >
              <span>View media &amp; handovers</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {testimonials.map((t) => (
              <article
                key={t.id}
                className="flex flex-col overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-[#F7FAFC]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#0F2C4F]">
                  <img
                    src={t.url}
                    alt={t.altText}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex flex-1 flex-col p-6">
                  <Quote className="h-5 w-5 text-[#B8923D]" />
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-[#2D3748]">{t.caption}</p>
                  {t.project && (
                    <div className="mt-5 border-t border-[#E2E8F0] pt-3.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#0F2C4F]">
                      {t.project.name} · {t.project.area}
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* H9: Full-Bleed Architectural Site Visit CTA */}
      <section className="relative overflow-hidden bg-[#091D36] py-20 text-center text-white lg:py-24">
        <div aria-hidden="true" className="absolute inset-0">
          <img
            src="/images/authentic/hero-card-bg-CBW7ZetO.jpg"
            alt=""
            className="h-full w-full object-cover opacity-25"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-[#091D36]/82" />
        </div>
        <div className="container-editorial relative max-w-3xl space-y-5">
          <p className="eyebrow-gold">Private Site Inspection</p>
          <h2 className="text-3xl font-bold tracking-[-0.025em] text-white sm:text-4xl">
            Walk a layout in person this week.
          </h2>
          <p className="text-sm leading-relaxed text-[#CBD5E0] sm:text-base">
            Inspect completed blacktop roads on-site, review original parent deed &amp; DTCP records
            at our site office, and lock your family&apos;s preferred plot with zero ambiguity.
          </p>
          <FinalCtaButtons
            phone={facts.phone || "75027 51555"}
            whatsappNumber={facts.whatsappNumber || "917502751555"}
          />
        </div>
      </section>
    </div>
  );
}
