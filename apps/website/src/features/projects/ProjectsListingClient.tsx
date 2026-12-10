"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BellRing, MapPin } from "lucide-react";
import { Button, EmptyState } from "@star-promoters/ui";
import { ProjectCard } from "../../components/ProjectCard";
import { useLeadModal } from "../../components/Providers";
import type { PublicProjectSummary } from "../../lib/types";

type TabStage = "CURRENT" | "UPCOMING" | "COMPLETED";

export function ProjectsListingClient({
  projects,
  comingSoonAreas,
  locations,
  initialTab = "CURRENT",
  initialArea = "All",
}: {
  projects: PublicProjectSummary[];
  comingSoonAreas: string[];
  locations: string[];
  initialTab?: TabStage;
  initialArea?: string;
}) {
  const { openLeadModal } = useLeadModal();
  const [activeTab, setActiveTab] = useState<TabStage>(initialTab);
  const [selectedArea, setSelectedArea] = useState(initialArea || "All");

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setSelectedArea(initialArea || "All");
  }, [initialArea]);

  const filtered = useMemo(() => {
    return projects.filter((p) => {
      if (p.stage !== activeTab) return false;
      if (selectedArea !== "All" && p.area.toLowerCase() !== selectedArea.toLowerCase()) {
        return false;
      }
      return true;
    });
  }, [projects, activeTab, selectedArea]);

  const currentCount = projects.filter((p) => p.stage === "CURRENT").length;
  const upcomingCount = projects.filter((p) => p.stage === "UPCOMING").length;

  return (
    <div className="space-y-10">
      {/* Architectural Stage Tabs & Location Selector */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div
          className="inline-flex flex-wrap gap-2"
          role="tablist"
          aria-label="Project stages"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "CURRENT"}
            onClick={() => setActiveTab("CURRENT")}
            className={`min-h-[44px] rounded-[4px] border px-5 py-2 text-sm font-semibold transition-colors ${
              activeTab === "CURRENT"
                ? "border-[#0F2C4F] bg-[#0F2C4F] text-white"
                : "border-[#CBD5E0] bg-white text-[#2D3748] hover:border-[#0F2C4F]"
            }`}
          >
            Current ({currentCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "UPCOMING"}
            onClick={() => setActiveTab("UPCOMING")}
            className={`min-h-[44px] rounded-[4px] border px-5 py-2 text-sm font-semibold transition-colors ${
              activeTab === "UPCOMING"
                ? "border-[#0F2C4F] bg-[#0F2C4F] text-white"
                : "border-[#CBD5E0] bg-white text-[#2D3748] hover:border-[#0F2C4F]"
            }`}
          >
            Upcoming ({upcomingCount})
          </button>
          {/* PRD Section 10: Completed tab count stays hidden */}
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "COMPLETED"}
            onClick={() => setActiveTab("COMPLETED")}
            className={`min-h-[44px] rounded-[4px] border px-5 py-2 text-sm font-semibold transition-colors ${
              activeTab === "COMPLETED"
                ? "border-[#0F2C4F] bg-[#0F2C4F] text-white"
                : "border-[#CBD5E0] bg-white text-[#2D3748] hover:border-[#0F2C4F]"
            }`}
          >
            Completed
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <MapPin className="h-4 w-4 text-[#B8923D]" />
          <label htmlFor="area-filter" className="sr-only">
            Filter by location
          </label>
          <select
            id="area-filter"
            value={selectedArea}
            onChange={(e) => setSelectedArea(e.target.value)}
            className="min-h-[44px] rounded-[4px] border border-[#CBD5E0] bg-white px-4 text-sm font-medium text-[#0F2C4F]"
          >
            <option value="All">All 6 Coimbatore Corridors</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Unapproved Coming Soon Notice on Upcoming Tab (PRD Section 10 & A9) */}
      {activeTab === "UPCOMING" && comingSoonAreas.length > 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-[6px] border border-[#D8C18B] bg-[#F7F1E1] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold text-[#0F2C4F]">
              New layouts coming soon in {comingSoonAreas.join(", ")}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">
              Statutory approvals are in progress. Register for launch priority to receive verified
              DTCP &amp; TN-RERA registration numbers when released.
            </p>
          </div>
          <Button
            variant="gold"
            onClick={() => openLeadModal({ mode: "NOTIFY_AREA", area: comingSoonAreas[0] })}
            className="shrink-0"
          >
            <BellRing className="h-4 w-4" />
            Notify Me
          </Button>
        </div>
      )}

      {/* Project Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title={`No ${activeTab.toLowerCase()} projects in ${selectedArea}`}
          description="Try selecting another Coimbatore corridor or clearing your location filter."
          action={
            <Button variant="outline" onClick={() => setSelectedArea("All")}>
              Show All Corridors
            </Button>
          }
        />
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((proj) => (
            <ProjectCard key={proj.id} project={proj} />
          ))}
        </div>
      )}
    </div>
  );
}
