"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar, MapPin, ShieldCheck } from "lucide-react";
import { Badge } from "@star-promoters/ui";
import { formatPaiseToInr } from "@star-promoters/utils";
import type { PublicProjectSummary } from "../lib/types";

export function ProjectCard({ project }: { project: PublicProjectSummary }) {
  const coverUrl =
    project.coverMedia?.url || "/images/authentic/star-hi-tech-city-DZAmVk3J.jpg";
  const coverKind = project.coverMedia?.kind || "ACTUAL";

  const isCurrent = project.stage === "CURRENT";
  const isUpcoming = project.stage === "UPCOMING";
  const isCompleted = project.stage === "COMPLETED";

  return (
    <article className="group flex flex-col overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-white transition-all duration-300 hover:border-[#CBD5E0] hover:shadow-[0_12px_32px_rgba(15,44,79,0.08)]">
      {/* Large Architectural Cover Photography */}
      <Link
        href={`/projects/${project.slug}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-[#0F2C4F]"
      >
        <img
          src={coverUrl}
          alt={project.coverMedia?.altText || `${project.name} in ${project.area}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          loading="lazy"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#091D36]/75 via-[#091D36]/20 to-transparent"
        />
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          {isCurrent && <Badge tone="success">Current</Badge>}
          {isUpcoming && <Badge tone="gold">Launching Soon</Badge>}
          {isCompleted && (
            <Badge tone="navy">Sold Out · {project.yearSoldOut || "Delivered"}</Badge>
          )}
        </div>
        <span className="absolute bottom-3 right-3.5 rounded-[3px] bg-[#091D36]/80 px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.08em] text-white/90">
          {coverKind === "ILLUSTRATION" ? "Illustration" : "Actual Photo"}
        </span>
      </Link>

      {/* Editorial Body */}
      <div className="flex flex-1 flex-col p-6">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#B8923D]">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span>
            {project.area}, {project.city}
          </span>
        </p>

        <h3 className="mt-1.5 text-xl font-bold tracking-[-0.015em] text-[#0F2C4F]">
          <Link href={`/projects/${project.slug}`} className="transition-colors hover:text-[#1B3F6B]">
            {project.name}
          </Link>
        </h3>
        {project.phaseName && (
          <p className="mt-0.5 text-xs font-medium text-[#718096]">{project.phaseName}</p>
        )}

        {/* Concise Approval Proof Line */}
        {(project.dtcpNo || project.reraNo) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#2D3748]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#2F855A]" />
            {project.dtcpNo && <span>DTCP: {project.dtcpNo}</span>}
            {project.reraNo && <span className="text-[#718096]">· RERA verified</span>}
          </div>
        )}

        {/* Stage Metrics Footer */}
        <div className="mt-5 flex-1 border-t border-[#EDF2F7] pt-4">
          {isCurrent && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#718096]">
                  Starting From
                </div>
                <div className="tabular-metrics mt-0.5 text-base font-bold text-[#0F2C4F]">
                  {project.pricePerCentFromPaise
                    ? `${formatPaiseToInr(project.pricePerCentFromPaise)} / cent`
                    : project.priceHeadline || "Transparent rate"}
                </div>
              </div>
              {project.counts && (
                <div className="border-l border-[#EDF2F7] pl-4">
                  <div className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#718096]">
                    Live Plots
                  </div>
                  <div className="tabular-metrics mt-0.5 text-base font-bold text-[#2F855A]">
                    {project.counts.available}{" "}
                    <span className="text-xs font-medium text-[#718096]">
                      / {project.counts.total} open
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {isUpcoming && (
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center gap-2 font-semibold text-[#0F2C4F]">
                <Calendar className="h-4 w-4 text-[#B8923D]" />
                Expected Launch: {project.expectedLaunchMonth || "Announcing Soon"}
              </div>
              {project.launchReservationEnabled && (
                <p className="text-xs font-medium text-[#2F855A]">
                  Priority Launch Reservation (₹10,000) eligible
                </p>
              )}
            </div>
          )}

          {isCompleted && (
            <div className="flex items-center gap-2 text-sm font-medium text-[#0F2C4F]">
              <ShieldCheck className="h-4 w-4 text-[#2F855A]" />
              <span>
                {project.totalPlots > 0 ? `${project.totalPlots} Plots Delivered` : "100% Sold Out"}
                {project.homesBuilt ? ` · ${project.homesBuilt} Families Settled` : ""}
              </span>
            </div>
          )}
        </div>

        <div className="mt-6">
          <Link
            href={`/projects/${project.slug}`}
            className="inline-flex min-h-[44px] w-full items-center justify-between rounded-[4px] border border-[#0F2C4F] bg-[#0F2C4F] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A1E37]"
          >
            <span>
              {isCurrent
                ? "Explore Plots & Pricing"
                : isUpcoming
                  ? "View Launch Details"
                  : "View Completed Showcase"}
            </span>
            <ArrowRight className="h-4 w-4 text-[#B8923D]" />
          </Link>
        </div>
      </div>
    </article>
  );
}
