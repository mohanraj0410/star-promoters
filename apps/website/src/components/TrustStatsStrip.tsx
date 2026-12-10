"use client";

import React from "react";

export interface TrustStatItem {
  order: number;
  number: string;
  label: string;
  status: string;
}

export function TrustStatsStrip({ items }: { items: TrustStatItem[] }) {
  if (!items || items.length === 0) return null;

  return (
    <section
      aria-label="Star Promoters verified track record"
      className="border-b border-[#E2E8F0] bg-white"
    >
      <div className="container-editorial">
        <div className="grid grid-cols-2 divide-x divide-y divide-[#E2E8F0] border-x border-[#E2E8F0] md:grid-cols-4">
          {items.slice(0, 8).map((stat) => (
            <div
              key={stat.order}
              className="group relative bg-white px-5 py-7 transition-colors hover:bg-[#F7FAFC] sm:px-7 sm:py-8"
            >
              <span
                aria-hidden="true"
                className="mb-3 block h-[2px] w-6 bg-[#B8923D] transition-all duration-300 group-hover:w-10"
              />
              <div className="tabular-metrics text-2xl font-bold tracking-[-0.025em] text-[#0F2C4F] sm:text-[32px]">
                {stat.number}
              </div>
              <div className="mt-1.5 text-xs font-medium tracking-[0.01em] text-[#4A5568] sm:text-sm">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
