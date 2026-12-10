import React from "react";
import Link from "next/link";
import { ArrowRight, Building2, FileCheck2, Landmark, Users } from "lucide-react";
import { PageHero } from "../../components/PageHero";
import { TrustStatsStrip } from "../../components/TrustStatsStrip";
import { fetchPublicSettings } from "../../services/public-api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "About Star Promoters",
  description:
    "Trusted plotted layouts and residential homes in Coimbatore since 2012 with DTCP & TN-RERA approvals and zero litigations.",
};

export default async function AboutPage() {
  const settings = await fetchPublicSettings();
  const stats = settings.homepageStats?.items || [];

  const services = [
    {
      index: "01",
      icon: Landmark,
      title: "Plotted Layouts",
      description:
        "DTCP & TN-RERA approved residential plots across Pappampatti, Chettipalayam, Kinathukadavu, Pollachi, Othakalmandapam, and Solavampalayam — starting from ₹5.50 lakh.",
    },
    {
      index: "02",
      icon: Building2,
      title: "Individual Homes & Villas",
      description:
        "550+ custom 1 BHK, 2 BHK, and bespoke residential homes constructed with transparent turnkey pricing starting from ₹32 lakh.",
    },
    {
      index: "03",
      icon: FileCheck2,
      title: "Approval & Registration Support",
      description:
        "Independent panel advocate title opinion, parent document scrutiny, bank loan coordination, sub-registrar accompaniment, and patta transfer support.",
    },
  ];

  const steps = [
    {
      num: "01",
      title: "Land Acquisition & Title Verification",
      desc: "50+ checks across seller history, parent deed chain, survey extent, road width, EC, and Patta/Chitta before acquisition.",
    },
    {
      num: "02",
      title: "DTCP & TN-RERA Statutory Approval",
      desc: "Mandatory government approvals secured and registration numbers published openly before any unit is offered.",
    },
    {
      num: "03",
      title: "Ground-Level Infrastructure",
      desc: "30–40 ft blacktop internal roads, stormwater drains, compound perimeter, corner boundary stones, and EB infrastructure.",
    },
    {
      num: "04",
      title: "Open Pricing & Direct Registration",
      desc: "Transparent per-cent pricing, written allotment letter, and dedicated executive accompaniment at the Sub-Registrar Office.",
    },
    {
      num: "05",
      title: "Post-Registration & Patta Transfer",
      desc: "After-sale document handover, Patta mutation assistance, and custom residential construction execution.",
    },
  ];

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="Established 2012 · South Coimbatore"
        title="Trusted Since 2012. Zero Litigations. Every Document Clear."
        subtitle="Star Promoters and Town City Developers Pvt. Ltd. develops DTCP and TN-RERA approved plotted layouts and custom homes across South Coimbatore. Every site starts with clear parent title and open pricing before a single square foot is sold."
        breadcrumbs={[{ label: "About Us" }]}
        imageUrl="/images/authentic/hero-card-bg-CBW7ZetO.jpg"
      />

      <TrustStatsStrip items={stats} />

      {/* Editorial Company Story Feature */}
      <section className="py-16 lg:py-20">
        <div className="container-editorial">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-5 lg:col-span-6">
              <div className="flex items-center gap-3">
                <span className="h-[1px] w-8 bg-[#B8923D]" aria-hidden="true" />
                <p className="eyebrow-gold">Our Heritage</p>
              </div>
              <h2 className="text-2xl font-bold leading-tight tracking-[-0.02em] text-[#0F2C4F] sm:text-3xl">
                14+ Years Across One Region. Every Layout on Record.
              </h2>
              <p className="text-sm leading-relaxed text-[#4A5568] sm:text-base">
                Founded by Venkatesan. P in 2012, Star Promoters expanded from our first plotted
                enclave in South Coimbatore to 65+ delivered layouts and 550+ built homes primarily
                through repeat buyers and multi-generation family referrals.
              </p>
              <div className="pt-2">
                <Link
                  href="/about/our-journey"
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] bg-[#0F2C4F] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A1E37]"
                >
                  <span>Explore Our Six-Stage Journey</span>
                  <ArrowRight className="h-4 w-4 text-[#B8923D]" />
                </Link>
              </div>
            </div>

            <div className="overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-[#0F2C4F] lg:col-span-6">
              <img
                src="/images/authentic/star-hi-tech-city-DZAmVk3J.jpg"
                alt="Star Promoters developed residential enclave in Coimbatore"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Disciplines — Hairline Architectural Grid */}
      <section className="border-y border-[#E2E8F0] bg-[#F7FAFC] py-16 lg:py-20">
        <div className="container-editorial">
          <div className="mb-10 max-w-xl">
            <p className="eyebrow-gold">Core Disciplines</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F] sm:text-3xl">
              What Star Promoters Builds &amp; Supports
            </h2>
          </div>

          <div className="grid divide-y divide-[#E2E8F0] rounded-[6px] border border-[#CBD5E0] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
            {services.map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.title} className="p-7">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#0F2C4F] text-[#B8923D]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="tabular-metrics text-xs font-bold tracking-[0.16em] text-[#B8923D]">
                      {s.index}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-[#0F2C4F]">{s.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4A5568]">{s.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5-Step Process Ledger */}
      <section className="py-16 lg:py-20">
        <div className="container-editorial">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2E8F0] pb-6">
            <div>
              <p className="eyebrow-gold">End-to-End Accountability</p>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F] sm:text-3xl">
                How We Work: Our 5-Step Standard
              </h2>
            </div>
            <Link
              href="/legal-approvals"
              className="inline-flex items-center gap-2 border-b border-[#0F2C4F] pb-0.5 text-sm font-semibold text-[#0F2C4F] hover:border-[#B8923D] hover:text-[#B8923D]"
            >
              <span>Inspect Legal &amp; Approval Register</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid divide-y divide-[#E2E8F0] border-b border-[#E2E8F0] md:grid-cols-5 md:divide-x md:divide-y-0">
            {steps.map((step) => (
              <div key={step.num} className="py-6 md:px-5 md:first:pl-0 md:last:pr-0">
                <div className="tabular-metrics text-xs font-bold uppercase tracking-[0.16em] text-[#B8923D]">
                  Step {step.num}
                </div>
                <h3 className="mt-2 text-sm font-bold leading-snug text-[#0F2C4F]">{step.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A5568]">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Meet Our Teams Navy Strip */}
      <section className="container-editorial">
        <div className="flex flex-col justify-between gap-6 rounded-[6px] bg-[#0F2C4F] p-8 text-white sm:p-10 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#B8923D]">
              <Users className="h-4 w-4" />
              <span>Real People Behind Every Layout</span>
            </div>
            <h2 className="text-2xl font-bold tracking-tight">
              Meet Leadership, Engineering &amp; Customer Care
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#CBD5E0]">
              Explore our civil site engineering group, Pothanur documentation office team, and
              30+ authorized channel partners across Tamil Nadu.
            </p>
          </div>
          <Link
            href="/about/teams"
            className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-[4px] bg-[#B8923D] px-6 py-3 text-sm font-semibold text-[#0F2C4F] transition-colors hover:bg-[#C6A04B]"
          >
            <span>Meet Our Teams</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
