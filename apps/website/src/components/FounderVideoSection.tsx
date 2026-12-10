"use client";

import React, { useState } from "react";
import { Play, Quote, ShieldCheck } from "lucide-react";
import { trackWebsiteEvent } from "../hooks/useLeadTracking";

export function FounderVideoSection({
  founderName,
  founderTitle,
  founderQuote,
  youtubeId,
  thumbnailUrl,
}: {
  founderName: string;
  founderTitle: string;
  founderQuote: string;
  youtubeId: string;
  thumbnailUrl: string;
}) {
  const [playing, setPlaying] = useState(false);

  const handlePlay = () => {
    setPlaying(true);
    trackWebsiteEvent("play_founder_video", { founderName });
  };

  return (
    <section className="border-y border-[#E2E8F0] bg-[#F7FAFC] py-20 lg:py-24">
      <div className="container-editorial">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Editorial Cinema Frame (7 cols) */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-[#0F2C4F]">
              {playing ? (
                <iframe
                  title="A message from our founder"
                  src={`https://www.youtube.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              ) : (
                <button
                  type="button"
                  onClick={handlePlay}
                  aria-label="Play founder message video"
                  className="group relative flex h-full w-full items-center justify-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B8923D]"
                >
                  <img
                    src={thumbnailUrl || "/images/authentic/hero-card-bg-CBW7ZetO.jpg"}
                    alt="Founder message video thumbnail"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-[#091D36]/40 transition-colors group-hover:bg-[#091D36]/30" />
                  <span className="relative flex h-[74px] w-[74px] items-center justify-center rounded-full border border-[#F6E0A8]/60 bg-[#B8923D] text-[#0F2C4F] shadow-xl transition-transform duration-300 group-hover:scale-105">
                    <Play className="ml-1 h-7 w-7 fill-current" />
                  </span>
                  <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-white">
                    <span className="rounded-[3px] bg-[#091D36]/85 px-3 py-1 font-medium">
                      60–90 sec · Tamil Audio with English Subtitles
                    </span>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Founder Editorial Statement (5 cols) */}
          <div className="space-y-6 lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-8 bg-[#B8923D]" aria-hidden="true" />
              <p className="eyebrow-gold">Leadership Ethos</p>
            </div>

            <h2 className="text-2xl font-bold leading-tight tracking-[-0.02em] text-[#0F2C4F] sm:text-3xl lg:text-[34px]">
              A direct commitment from our founder
            </h2>

            <blockquote className="border-l-2 border-[#B8923D] pl-5 text-[#2D3748]">
              <Quote className="mb-2 h-5 w-5 text-[#B8923D]" />
              <p className="text-lg font-medium leading-relaxed text-[#0F2C4F]">
                &ldquo;{founderQuote}&rdquo;
              </p>
            </blockquote>

            <div className="border-t border-[#E2E8F0] pt-5">
              <div className="text-base font-bold text-[#0F2C4F]">{founderName}</div>
              <div className="mt-0.5 text-sm text-[#4A5568]">{founderTitle}</div>
            </div>

            <p className="flex items-start gap-2.5 text-sm leading-relaxed text-[#4A5568]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#2F855A]" />
              <span>
                Every Star Promoters community undergoes 50+ independent parent deed, revenue, EC,
                and engineering audits prior to launch.
              </span>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
