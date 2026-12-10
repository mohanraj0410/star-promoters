"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export interface JourneyMilestone {
  phase: string;
  years: string;
  titleEn: string;
  descEn: string;
  titleTa: string;
  descTa: string;
  image: string;
}

export const STAR_JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    phase: "Seed",
    years: "2012–2014",
    titleEn: "The Beginning",
    descEn:
      "Our first plotted layout in South Coimbatore. Early families trusted us on a clear-title promise before we had a decades-long track record to point to.",
    titleTa: "விதை — தொடக்கம் (2012–2014)",
    descTa:
      "தென் கோயம்புத்தூரில் எங்கள் முதல் தெளிவான உரிமை ஆவணங்களுடன் கூடிய வீட்டுமனைத் திட்டம். குடும்பங்களின் நம்பிக்கையே எங்கள் அடித்தளமாக அமைந்தது.",
    image: "/images/authentic/journey-card-1-SB1JqC4N.jpg",
  },
  {
    phase: "Root",
    years: "2015–2016",
    titleEn: "The Chettipalayam Corridor",
    descEn:
      "Early layouts along Chettipalayam sold out cleanly as hundreds of families settled on legally vetted residential land ahead of urban expansion.",
    titleTa: "வேர் — செட்டிபாளையம் வளர்ச்சி (2015–2016)",
    descTa:
      "செட்டிபாளையம் பகுதியில் சட்டபூர்வமாக தெளிவான வீட்டுமனைகள் முழுமையாக விற்பனையாகி நூற்றுக்கணக்கான குடும்பங்கள் குடியேறினர்.",
    image: "/images/authentic/journey-card-2-Cr_VSSIk.jpg",
  },
  {
    phase: "Growth",
    years: "2017–2018",
    titleEn: "Podanur & Kinathukadavu — Star Heritage Era",
    descEn:
      "During the Star Heritage era, repeat buyers and family referrals overtook advertising as our largest source of customers.",
    titleTa: "வளர்ச்சி — போத்தனூர் & கிணத்துக்கடவு (2017–2018)",
    descTa:
      "ஸ்டார் ஹெரிடேஜ் காலகட்டத்தில், முந்தைய வாடிக்கையாளர்களின் பரிந்துரைகளே எங்கள் முக்கிய வளர்ச்சி சக்தியாக மாறியது.",
    image: "/images/authentic/journey-card-3-oUrpdV-V.jpg",
  },
  {
    phase: "Blossom",
    years: "2019–2021",
    titleEn: "Building Complete Homes",
    descEn:
      "Plots alone were not enough. We expanded into custom individual home construction, initiating the delivery of 550+ homes on schedule.",
    titleTa: "மலர்ச்சி — வீடுகள் கட்டுமானம் (2019–2021)",
    descTa:
      "வீட்டுமனைகளுடன் தனி வீடுகளையும் தரமாகக் கட்டி 550+ குடும்பங்களின் கனவு இல்லங்களைக் குறித்த நேரத்தில் ஒப்படைத்தோம்.",
    image: "/images/authentic/journey-card-4-CSLhwbeV.jpg",
  },
  {
    phase: "Fruit",
    years: "2022–2024",
    titleEn: "Systems, Approvals & Live Transparency",
    descEn:
      "Mandatory DTCP & TN-RERA registration before every launch plus transparent live plot availability so buyers never face guesswork.",
    titleTa: "கனி — வெளிப்படையான ஒப்புதல் & நேரலை நிலவரம் (2022–2024)",
    descTa:
      "ஒவ்வொரு திட்டமும் DTCP & TN-RERA ஒப்புதலுடன் தொடங்கப்பட்டு, வெளிப்படையான விலை மற்றும் நேரலை மனை நிலவரம் அறிமுகப்படுத்தப்பட்டது.",
    image: "/images/authentic/journey-card-5-jXkmuI7i.jpg",
  },
  {
    phase: "Beyond",
    years: "2025–Today",
    titleEn: "Star Meridian & 65+ Communities",
    descEn:
      "Flagship Star Meridian at Pappampatti on the L&T Bypass corridor — surpassing 65+ projects, 4,065 families, and 40 lakh+ sq.ft delivered with zero litigations.",
    titleTa: "எதிர்காலம் — ஸ்டார் மெரிடியன் & 65+ திட்டங்கள் (2025–இன்று)",
    descTa:
      "பாப்பம்பட்டி L&T பைபாஸ் சாலையில் ஸ்டார் மெரிடியன் திட்டத்துடன் 65+ திட்டங்கள், 4,065+ குடும்பங்கள் மற்றும் பூஜ்ஜிய வழக்குகளுடன் தொடர்கிறோம்.",
    image: "/images/authentic/journey-card-6-Bf7jJXVa.jpg",
  },
];

export function JourneyTimeline({
  compact = false,
  showTamilToggle = true,
}: {
  compact?: boolean;
  showTamilToggle?: boolean;
}) {
  const [lang, setLang] = useState<"en" | "ta">("en");

  return (
    <div className="space-y-8">
      {showTamilToggle && (
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-4">
          <p className="text-sm text-[#4A5568]">
            Six milestones from a single clear-title pledge in 2012 to 65+ South Coimbatore
            communities.
          </p>
          <div
            className="inline-flex rounded-[4px] border border-[#CBD5E0] bg-white p-0.5"
            role="group"
            aria-label="Journey language toggle"
          >
            <button
              type="button"
              onClick={() => setLang("en")}
              className={`rounded-[3px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                lang === "en" ? "bg-[#0F2C4F] text-white" : "text-[#4A5568] hover:text-[#0F2C4F]"
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang("ta")}
              className={`rounded-[3px] px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                lang === "ta" ? "bg-[#0F2C4F] text-white" : "text-[#4A5568] hover:text-[#0F2C4F]"
              }`}
            >
              தமிழ்
            </button>
          </div>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {STAR_JOURNEY_MILESTONES.map((step, index) => (
          <div
            key={step.phase}
            className="flex flex-col overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-white"
          >
            {!compact && (
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#0F2C4F]">
                <img
                  src={step.image}
                  alt={step.titleEn}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            )}
            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-center justify-between border-b border-[#EDF2F7] pb-3">
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#B8923D]">
                  0{index + 1} · {step.phase}
                </span>
                <span className="tabular-metrics text-xs font-semibold text-[#0F2C4F]">
                  {step.years}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold leading-snug text-[#0F2C4F]">
                {lang === "ta" ? step.titleTa : step.titleEn}
              </h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#4A5568]">
                {lang === "ta" ? step.descTa : step.descEn}
              </p>
            </div>
          </div>
        ))}
      </div>

      {compact && (
        <div className="pt-2">
          <Link
            href="/about/our-journey"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] border border-[#0F2C4F] bg-white px-6 py-2.5 text-sm font-semibold text-[#0F2C4F] transition-colors hover:bg-[#0F2C4F] hover:text-white"
          >
            <span>Explore Full Illustrated Timeline (2012–2026)</span>
            <ArrowRight className="h-4 w-4 text-[#B8923D]" />
          </Link>
        </div>
      )}
    </div>
  );
}
