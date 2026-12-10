import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Quote } from "lucide-react";
import { JourneyTimeline } from "../../../components/JourneyTimeline";
import { PageHero } from "../../../components/PageHero";

export const metadata = {
  title: "Our Journey (2012–2026)",
  description:
    "From our first South Coimbatore layout in 2012 to 65+ communities, 4,065 families, and zero litigations.",
};

export default function OurJourneyPage() {
  const pillars = [
    {
      num: "01",
      title: "We Check First",
      desc: "Every property passes 50+ legal, revenue, and engineering checks before Star Promoters acquires or offers it.",
    },
    {
      num: "02",
      title: "We Price Clearly",
      desc: "The first rate per cent quoted openly stays the same. All inclusions and statutory registration charges are explained upfront.",
    },
    {
      num: "03",
      title: "We Stay With You",
      desc: "One dedicated executive and our Coimbatore head office team assist from site visit through sub-registrar registration and patta transfer.",
    },
  ];

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="2012 – 2026 · Six Milestones"
        title="14+ Years in One Region. Every Layout on Record."
        subtitle="One layout, and one rule we never broke: 'Never sell a plot whose documents you would not accept for your own family.'"
        breadcrumbs={[
          { label: "About Us", href: "/about" },
          { label: "Our Journey" },
        ]}
        imageUrl="/images/authentic/journey-card-1-SB1JqC4N.jpg"
      />

      <section className="container-editorial space-y-14 py-14">
        {/* Founder Pull-Quote Architectural Band */}
        <div className="rounded-[6px] border-l-4 border-[#B8923D] bg-[#F7FAFC] p-7 sm:p-9">
          <Quote className="h-6 w-6 text-[#B8923D]" />
          <p className="mt-3 text-xl font-medium italic leading-relaxed text-[#0F2C4F]">
            &ldquo;Never sell a plot whose documents you would not accept for your own family.&rdquo;
          </p>
          <p className="mt-3 text-sm font-bold text-[#4A5568]">
            — Venkatesan. P, Founder &amp; CEO of Star Promoters
          </p>
        </div>

        <JourneyTimeline compact={false} showTamilToggle={true} />

        {/* Three Enduring Principles */}
        <div className="border-t border-[#E2E8F0] pt-12">
          <p className="eyebrow-gold">Unchanged Principles</p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
            Three Things We Do the Same Way We Did in 2012
          </h2>
          <div className="mt-6 grid divide-y divide-[#E2E8F0] rounded-[6px] border border-[#CBD5E0] bg-white md:grid-cols-3 md:divide-x md:divide-y-0">
            {pillars.map((p) => (
              <div key={p.num} className="p-6">
                <span className="tabular-metrics text-xs font-bold uppercase tracking-[0.14em] text-[#B8923D]">
                  Principle {p.num}
                </span>
                <h3 className="mt-2 flex items-center gap-2 text-lg font-bold text-[#0F2C4F]">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-[#2F855A]" />
                  <span>{p.title}</span>
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A5568]">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Action */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[6px] bg-[#0F2C4F] p-8 text-white">
          <div>
            <h3 className="text-xl font-bold">Ready to see our current DTCP-approved layouts?</h3>
            <p className="mt-1 text-sm text-[#CBD5E0]">
              Explore live plot availability across Coimbatore growth corridors.
            </p>
          </div>
          <Link
            href="/projects?stage=CURRENT"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] bg-[#B8923D] px-6 py-2.5 text-sm font-semibold text-[#0F2C4F] hover:bg-[#C6A04B]"
          >
            <span>View Current Projects</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
