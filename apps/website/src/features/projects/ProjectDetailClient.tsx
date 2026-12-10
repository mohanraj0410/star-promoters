"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BellRing,
  CalendarCheck2,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  PhoneCall,
  Play,
  ShieldCheck,
  X,
} from "lucide-react";
import { ApprovalBadge, Badge, Button } from "@star-promoters/ui";
import { formatIstDate, formatPaiseToInr, formatRupeesToInr } from "@star-promoters/utils";
import { useLeadModal } from "../../components/Providers";
import { trackWebsiteEvent } from "../../hooks/useLeadTracking";
import type { PublicProjectDetail } from "../../lib/types";
import { EmiCalculator } from "./EmiCalculator";
import { LiveInventorySection } from "./LiveInventorySection";
import { ReservationModal } from "./ReservationModal";

export function ProjectDetailClient({
  project,
  phone,
}: {
  project: PublicProjectDetail;
  phone: string;
}) {
  const { openLeadModal } = useLeadModal();
  const [selectedEmiPlot, setSelectedEmiPlot] = useState<{
    plotNo: string;
    totalPriceRupees: number;
  } | null>(null);
  const [snapshotVideoPlaying, setSnapshotVideoPlaying] = useState(false);
  const [showAllPlaces, setShowAllPlaces] = useState(false);
  const [lightboxMedia, setLightboxMedia] = useState<{
    url: string;
    caption: string;
    kind: string;
    youtubeId?: string | null;
    type: string;
  } | null>(null);
  const [launchReserveOpen, setLaunchReserveOpen] = useState(false);

  useEffect(() => {
    trackWebsiteEvent("view_project", { projectId: project.id, stage: project.stage });
  }, [project.id, project.stage]);

  // Archived State (SOP 2)
  if (project.archived || project.stage === "ARCHIVED") {
    return (
      <div className="container-editorial max-w-3xl py-24 text-center">
        <Badge tone="neutral">Archived Project</Badge>
        <h1 className="mt-4 text-3xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
          {project.name}
        </h1>
        <p className="mt-3 text-base text-[#4A5568]">
          This project is no longer listed for sale. Explore our active DTCP &amp; TN-RERA
          approved Coimbatore communities below.
        </p>
        <Link
          href="/projects"
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-[4px] bg-[#0F2C4F] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0A1E37]"
        >
          <span>View Active Projects</span>
          <ArrowRight className="h-4 w-4 text-[#B8923D]" />
        </Link>
      </div>
    );
  }

  // UPCOMING STAGE (SOP 3B: Launching Soon, max 3 highlights, NO regular pricing or live inventory)
  if (project.stage === "UPCOMING") {
    return (
      <div className="bg-white pb-20">
        <section className="relative overflow-hidden border-b border-[#1B3F6B] bg-[#0F2C4F] py-14 text-white lg:py-20">
          <div className="container-editorial">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#CBD5E0]">
                <li>
                  <Link href="/" className="hover:text-white">
                    Home
                  </Link>
                </li>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <li>
                  <Link href="/projects?stage=UPCOMING" className="hover:text-white">
                    Upcoming Projects
                  </Link>
                </li>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <li className="font-medium text-white">{project.name}</li>
              </ol>
            </nav>

            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <div className="flex flex-wrap items-center gap-3">
                  <Badge tone="gold">
                    Launching Soon · {project.expectedLaunchMonth || "Upcoming"}
                  </Badge>
                </div>
                <h1 className="text-3xl font-bold leading-tight tracking-[-0.025em] sm:text-4xl lg:text-[44px]">
                  {project.name}
                </h1>
                <p className="flex items-center gap-2 text-sm text-[#CBD5E0]">
                  <MapPin className="h-4 w-4 text-[#B8923D]" />
                  <span>
                    {project.area}, {project.city}
                  </span>
                </p>
                <ApprovalBadge dtcpNo={project.dtcpNo} reraNo={project.reraNo} />

                <ul className="space-y-2.5 border-t border-white/15 pt-4 text-sm text-[#E2E8F0]">
                  {project.highlights.slice(0, 3).map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#B8923D]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    variant="gold"
                    size="lg"
                    onClick={() =>
                      openLeadModal({
                        mode: "NOTIFY_LAUNCH",
                        projectId: project.id,
                        projectName: project.name,
                        projectSlug: project.slug,
                        area: project.area,
                      })
                    }
                  >
                    <BellRing className="h-4 w-4" />
                    Notify Me at Launch
                  </Button>

                  {project.launchReservationEnabled && (
                    <Button
                      variant="outline-light"
                      size="lg"
                      onClick={() => setLaunchReserveOpen(true)}
                    >
                      Priority Launch Reserve – ₹10,000
                    </Button>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-[6px] border border-white/20 bg-[#091D36]">
                  <img
                    src={
                      project.coverMedia?.url ||
                      "/images/authentic/star-metro-tranquil-BICqVYhZ.png"
                    }
                    alt={project.coverMedia?.altText || project.name}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {launchReserveOpen && (
          <ReservationModal
            open={true}
            onClose={() => setLaunchReserveOpen(false)}
            mode="LAUNCH"
            projectId={project.id}
            projectName={project.name}
            projectSlug={project.slug}
          />
        )}
      </div>
    );
  }

  // COMPLETED STAGE (SOP 4B: Sold Out, Year, Recent Photo, Facts Strip, Approved Layout; NO price/inventory/reserve)
  if (project.stage === "COMPLETED") {
    return (
      <div className="bg-white pb-20">
        <section className="border-b border-[#1B3F6B] bg-[#0F2C4F] py-14 text-white lg:py-20">
          <div className="container-editorial">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#CBD5E0]">
                <li>
                  <Link href="/" className="hover:text-white">
                    Home
                  </Link>
                </li>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <li>
                  <Link href="/projects?stage=COMPLETED" className="hover:text-white">
                    Completed Communities
                  </Link>
                </li>
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                <li className="font-medium text-white">{project.name}</li>
              </ol>
            </nav>

            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="space-y-5 lg:col-span-7">
                <Badge tone="gold">
                  Sold Out · Delivered {project.yearSoldOut || ""}
                </Badge>
                <h1 className="text-3xl font-bold leading-tight tracking-[-0.025em] sm:text-4xl lg:text-[44px]">
                  {project.name}
                </h1>
                <p className="flex items-center gap-2 text-sm text-[#CBD5E0]">
                  <MapPin className="h-4 w-4 text-[#B8923D]" />
                  <span>{project.address}</span>
                </p>
                <ApprovalBadge dtcpNo={project.dtcpNo} reraNo={project.reraNo} />

                <div className="grid grid-cols-3 divide-x divide-white/15 rounded-[4px] border border-white/15 bg-white/5">
                  <div className="p-4">
                    <div className="text-[11px] uppercase tracking-wider text-[#CBD5E0]">
                      Status
                    </div>
                    <div className="mt-1 font-bold text-white">100% Sold Out</div>
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] uppercase tracking-wider text-[#CBD5E0]">
                      Plots Delivered
                    </div>
                    <div className="tabular-metrics mt-1 font-bold text-white">
                      {project.totalPlots || "All"}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="text-[11px] uppercase tracking-wider text-[#CBD5E0]">
                      Year Sold Out
                    </div>
                    <div className="tabular-metrics mt-1 font-bold text-white">
                      {project.yearSoldOut || "Delivered"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    href="/projects?stage=CURRENT"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-[#B8923D] px-6 py-3 text-sm font-semibold text-[#0F2C4F] hover:bg-[#C6A04B]"
                  >
                    <span>See Projects Open Now</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={`tel:+91${phone.replace(/\D/g, "")}`}
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] border border-white/35 bg-white/5 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15"
                  >
                    <PhoneCall className="h-4 w-4 text-[#B8923D]" />
                    <span>Call Our Team</span>
                  </a>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="overflow-hidden rounded-[6px] border border-white/20 bg-[#091D36]">
                  <img
                    src={
                      project.coverMedia?.url ||
                      "/images/authentic/Completed-and-occupied-layout-Dl8sKkeX.png"
                    }
                    alt={project.coverMedia?.altText || project.name}
                    className="aspect-[16/10] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {project.documents.length > 0 && (
          <section className="container-editorial py-14">
            <h2 className="text-2xl font-bold text-[#0F2C4F]">Approved Layout &amp; Public Records</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {project.documents.map((doc) => (
                <a
                  key={doc.id}
                  href={doc.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-[4px] border border-[#E2E8F0] bg-[#F7FAFC] p-4 transition-colors hover:border-[#0F2C4F] hover:bg-white"
                >
                  <span className="text-sm font-semibold text-[#0F2C4F]">{doc.publicTitle}</span>
                  <Download className="h-4 w-4 text-[#B8923D]" />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  }

  // CURRENT STAGE — STRICT SOP 2 SECTIONS 1 TO 7 IN ORDER
  const groupedPlaces = {
    ROAD: project.places.filter((p) => p.category === "ROAD"),
    LANDMARK: project.places.filter((p) => p.category === "LANDMARK"),
    SCHOOL: project.places.filter((p) => p.category === "SCHOOL"),
    HOSPITAL: project.places.filter((p) => p.category === "HOSPITAL"),
    OTHER: project.places.filter((p) => p.category === "OTHER"),
  };

  const placeCategoryLabels: Record<keyof typeof groupedPlaces, string> = {
    ROAD: "Connecting Roads",
    LANDMARK: "Nearby Landmarks",
    SCHOOL: "Schools & Colleges",
    HOSPITAL: "Hospitals",
    OTHER: "Other Nearby Places",
  };

  const docGroups = project.documents.reduce<Record<string, typeof project.documents>>((acc, doc) => {
    const key = doc.category.replace(/_/g, " ");
    acc[key] = acc[key] || [];
    acc[key].push(doc);
    return acc;
  }, {});

  return (
    <div className="bg-white pb-20">
      {/* SECTION 1: Project Introduction */}
      <section id="section-overview" className="border-b border-[#E2E8F0] bg-[#F7FAFC] py-10 sm:py-14">
        <div className="container-editorial">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#4A5568]">
              <li>
                <Link href="/" className="hover:text-[#0F2C4F]">
                  Home
                </Link>
              </li>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <li>
                <Link href="/projects?stage=CURRENT" className="hover:text-[#0F2C4F]">
                  Projects
                </Link>
              </li>
              <ChevronRight className="h-3.5 w-3.5 opacity-60" />
              <li className="font-semibold text-[#0F2C4F]">{project.name}</li>
            </ol>
          </nav>

          <div className="grid items-start gap-10 lg:grid-cols-12">
            {/* Left Details Column (6 cols) */}
            <div className="space-y-5 lg:col-span-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="success">Current · Sales Open</Badge>
                <Badge tone="navy-soft">{project.landAreaText || `${project.totalPlots} Plots`}</Badge>
              </div>

              <div>
                <h1 className="text-3xl font-bold leading-[1.12] tracking-[-0.025em] text-[#0F2C4F] sm:text-4xl lg:text-[42px]">
                  {project.name}
                </h1>
                {project.phaseName && (
                  <p className="mt-1 text-base font-medium text-[#4A5568]">{project.phaseName}</p>
                )}
              </div>

              <p className="flex items-start gap-2 text-sm text-[#4A5568]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B8923D]" />
                <span>{project.address}</span>
              </p>

              <ApprovalBadge dtcpNo={project.dtcpNo} reraNo={project.reraNo} />

              {/* Clean Architectural Pricing Ledger */}
              <div className="rounded-[6px] border border-[#CBD5E0] bg-white p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#EDF2F7] pb-3">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#718096]">
                    Approved Pricing
                  </span>
                  {project.rateEffectiveDate && (
                    <span className="text-[11px] text-[#718096]">
                      Effective: {formatIstDate(project.rateEffectiveDate)}
                    </span>
                  )}
                </div>

                <div className="tabular-metrics mt-3 text-2xl font-bold tracking-tight text-[#0F2C4F]">
                  {project.priceHeadline ||
                    (project.pricePerCentFromPaise
                      ? `From ${formatPaiseToInr(project.pricePerCentFromPaise)} per cent`
                      : "Transparent Per-Cent Pricing")}
                </div>

                {Array.isArray(project.configurationPricesJson) &&
                  project.configurationPricesJson.length > 0 && (
                    <div className="mt-4 divide-y divide-[#EDF2F7] border-t border-[#EDF2F7] text-xs">
                      {project.configurationPricesJson.map((cfg) => (
                        <div
                          key={cfg.option}
                          className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                        >
                          <span className="font-semibold text-[#0F2C4F]">{cfg.option}</span>
                          <span className="tabular-metrics font-medium text-[#2D3748]">
                            {cfg.fromRupees
                              ? cfg.toRupees
                                ? `${formatRupeesToInr(cfg.fromRupees)} – ${formatRupeesToInr(cfg.toRupees)} ${
                                    cfg.unit === "PER_CENT" ? "per cent" : "per home"
                                  }`
                                : `From ${formatRupeesToInr(cfg.fromRupees)} ${
                                    cfg.unit === "PER_CENT" ? "per cent" : "per home"
                                  }`
                              : "Price on request"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                {project.inclusionsText && (
                  <p className="mt-3 border-t border-[#EDF2F7] pt-3 text-xs leading-relaxed text-[#1E5B3A]">
                    <strong>Included:</strong> {project.inclusionsText}
                  </p>
                )}
                {project.extrasText && (
                  <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">
                    <strong>Extra:</strong> {project.extrasText}
                  </p>
                )}
              </div>

              {/* Primary Buyer Conversion Actions */}
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#live-inventory"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-[4px] bg-[#0F2C4F] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0A1E37]"
                >
                  <span>View Live Inventory</span>
                  <ArrowRight className="h-4 w-4 text-[#B8923D]" />
                </a>
                <Button
                  variant="gold"
                  size="lg"
                  onClick={() =>
                    openLeadModal({
                      mode: "BOOK_SITE_VISIT",
                      projectId: project.id,
                      projectName: project.name,
                      projectSlug: project.slug,
                    })
                  }
                >
                  <CalendarCheck2 className="h-4 w-4" />
                  Book a Site Visit
                </Button>
              </div>
            </div>

            {/* Right Cover Photography (6 cols) */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-[#0F2C4F]">
                <img
                  src={
                    project.coverMedia?.url ||
                    "/images/authentic/star-hi-tech-city-DZAmVk3J.jpg"
                  }
                  alt={project.coverMedia?.altText || project.name}
                  className="aspect-[16/10] w-full object-cover"
                />
                <span className="absolute bottom-3.5 right-3.5 rounded-[3px] bg-[#091D36]/85 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-white">
                  {project.coverMedia?.kind === "ILLUSTRATION"
                    ? "Illustration"
                    : "Actual Site Photo"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Desktop Section Quick-Jump Nav Bar */}
      <div className="sticky top-[82px] z-30 hidden border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md lg:block">
        <div className="container-editorial flex items-center gap-7 overflow-x-auto py-3 text-xs font-semibold text-[#4A5568]">
          <a href="#section-overview" className="whitespace-nowrap hover:text-[#0F2C4F]">
            01 · Overview
          </a>
          {(project.snapshotVideo || project.snapshotPhotos.length > 0) && (
            <a href="#section-snapshot" className="whitespace-nowrap hover:text-[#0F2C4F]">
              02 · Snapshot
            </a>
          )}
          <a href="#section-connectivity" className="whitespace-nowrap hover:text-[#0F2C4F]">
            03 · Connectivity
          </a>
          <a href="#live-inventory" className="whitespace-nowrap text-[#0F2C4F] underline decoration-[#B8923D] decoration-2 underline-offset-4">
            04 · Live Inventory
          </a>
          {project.emiEnabled && (
            <a href="#emi-calculator" className="whitespace-nowrap hover:text-[#0F2C4F]">
              05 · EMI Calculator
            </a>
          )}
          {Object.keys(docGroups).length > 0 && (
            <a href="#section-downloads" className="whitespace-nowrap hover:text-[#0F2C4F]">
              06 · Downloads
            </a>
          )}
          {project.gallery.length > 0 && (
            <a href="#section-gallery" className="whitespace-nowrap hover:text-[#0F2C4F]">
              07 · Gallery
            </a>
          )}
        </div>
      </div>

      <div className="container-editorial space-y-16 pt-12">
        {/* SECTION 2: Project Snapshot */}
        {(project.snapshotVideo || project.snapshotPhotos.length > 0) && (
          <section id="section-snapshot" className="scroll-mt-36 space-y-6">
            <div className="border-b border-[#E2E8F0] pb-4">
              <p className="eyebrow-gold">Section 02 · Visual Walkthrough</p>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
                Project Snapshot
              </h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              {project.snapshotVideo && (
                <div className="lg:col-span-6">
                  <div className="relative aspect-video overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-[#0F2C4F]">
                    {snapshotVideoPlaying && project.snapshotVideo.youtubeId ? (
                      <iframe
                        title={project.snapshotVideo.caption}
                        src={`https://www.youtube.com/embed/${encodeURIComponent(project.snapshotVideo.youtubeId)}?autoplay=1&rel=0`}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSnapshotVideoPlaying(true)}
                        className="group relative flex h-full w-full items-center justify-center"
                      >
                        <img
                          src={
                            project.snapshotVideo.thumbnailUrl ||
                            "/images/authentic/hero-card-bg-CBW7ZetO.jpg"
                          }
                          alt={project.snapshotVideo.caption}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-[#091D36]/40" />
                        <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-[#B8923D] text-[#0F2C4F] shadow-xl">
                          <Play className="ml-0.5 h-6 w-6 fill-current" />
                        </span>
                        <span className="absolute bottom-3 left-3 rounded-[3px] bg-[#091D36]/85 px-3 py-1 text-xs font-medium text-white">
                          {project.snapshotVideo.caption}
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              <div
                className={`grid grid-cols-2 gap-3 sm:grid-cols-3 ${
                  project.snapshotVideo ? "lg:col-span-6" : "lg:col-span-12"
                }`}
              >
                {project.snapshotPhotos.slice(0, 6).map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() =>
                      setLightboxMedia({
                        url: photo.url,
                        caption: photo.caption,
                        kind: photo.kind,
                        type: "PHOTO",
                      })
                    }
                    className="group overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-[#F7FAFC] text-left transition-colors hover:border-[#0F2C4F]"
                  >
                    <img
                      src={photo.url}
                      alt={photo.altText}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="block truncate px-2.5 py-2 text-[11px] font-medium text-[#2D3748]">
                      {photo.caption}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* SECTION 3: Location & Connectivity */}
        <section
          id="section-connectivity"
          className="scroll-mt-36 rounded-[6px] border border-[#E2E8F0] bg-[#F7FAFC] p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
            <div>
              <p className="eyebrow-gold">Section 03 · Site Connectivity</p>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
                Location &amp; Connectivity
              </h2>
              {project.directionsNote && (
                <p className="mt-1 text-sm text-[#4A5568]">{project.directionsNote}</p>
              )}
            </div>
            {project.mapPinUrl && (
              <a
                href={project.mapPinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#0F2C4F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A1E37]"
              >
                <MapPin className="h-4 w-4 text-[#B8923D]" />
                <span>Open in Google Maps</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            )}
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
              {(Object.keys(groupedPlaces) as Array<keyof typeof groupedPlaces>).map((cat) => {
                const rows = groupedPlaces[cat];
                if (rows.length === 0) return null;
                const visibleRows = showAllPlaces ? rows : rows.slice(0, 3);
                return (
                  <div key={cat} className="rounded-[4px] border border-[#E2E8F0] bg-white p-5">
                    <h3 className="border-b border-[#EDF2F7] pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#B8923D]">
                      {placeCategoryLabels[cat]}
                    </h3>
                    <ul className="mt-3 divide-y divide-[#F1F5F9] text-sm">
                      {visibleRows.map((pl) => (
                        <li key={pl.id} className="py-2.5 first:pt-0 last:pb-0">
                          <div className="font-semibold text-[#0F2C4F]">{pl.name}</div>
                          <div className="tabular-metrics mt-0.5 text-xs text-[#4A5568]">
                            {pl.distanceKm} km
                            {pl.driveMinutes ? ` · ~${pl.driveMinutes} mins` : ""}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="overflow-hidden rounded-[4px] border border-[#CBD5E0] bg-white lg:col-span-4">
              <img
                src="/images/authentic/region-connectivity-C2eOOD1Z.webp"
                alt="South Coimbatore strategic corridor map"
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
              <div className="border-t border-[#E2E8F0] p-4">
                <p className="text-xs font-semibold text-[#0F2C4F]">South Coimbatore Growth Belt</p>
                <p className="mt-1 text-xs leading-relaxed text-[#4A5568]">
                  Direct access to L&amp;T Bypass, Trichy Road, and Pollachi Highway corridors.
                </p>
              </div>
            </div>
          </div>

          {project.places.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllPlaces((v) => !v)}
              className="mt-4 text-xs font-semibold text-[#0F2C4F] underline md:hidden"
            >
              {showAllPlaces ? "Show less" : "Show more nearby landmarks"}
            </button>
          )}
        </section>

        {/* SECTION 4: Live Inventory (Redbus-style) */}
        <LiveInventorySection
          projectId={project.id}
          projectSlug={project.slug}
          projectName={project.name}
          projectArea={project.area}
          phone={phone}
          onSelectPlotForEmi={(pl) => setSelectedEmiPlot(pl)}
        />

        {/* SECTION 5: EMI Calculator */}
        {project.emiEnabled && (
          <section id="emi-calculator" className="scroll-mt-36">
            <EmiCalculator
              projectSlug={project.slug}
              defaults={project.emiDefaultsJson}
              selectedPlot={selectedEmiPlot}
              estimateNote={project.emiEstimateNote}
              phone={phone}
            />
          </section>
        )}

        {/* SECTION 6: Public Approved Downloads */}
        {Object.keys(docGroups).length > 0 && (
          <section
            id="section-downloads"
            className="scroll-mt-36 rounded-[6px] border border-[#E2E8F0] bg-[#F7FAFC] p-6 sm:p-8"
          >
            <p className="eyebrow-gold">Section 06 · Approved Public Records</p>
            <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
              Brochure, Layout &amp; Approvals
            </h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {Object.entries(docGroups).map(([catName, docs]) => (
                <div key={catName} className="space-y-3">
                  <h3 className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#B8923D]">
                    {catName}
                  </h3>
                  {docs.map((doc) => (
                    <a
                      key={doc.id}
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackWebsiteEvent("download_document", {
                          title: doc.publicTitle,
                          projectSlug: project.slug,
                        })
                      }
                      className="flex items-center justify-between gap-3 rounded-[4px] border border-[#CBD5E0] bg-white p-4 transition-colors hover:border-[#0F2C4F]"
                    >
                      <div className="flex items-start gap-2.5">
                        <FileText className="mt-0.5 h-5 w-5 shrink-0 text-[#0F2C4F]" />
                        <div>
                          <div className="text-sm font-semibold text-[#0F2C4F]">
                            {doc.publicTitle}
                          </div>
                          {doc.revisionDate && (
                            <div className="text-xs text-[#718096]">
                              Updated {formatIstDate(doc.revisionDate)}
                            </div>
                          )}
                        </div>
                      </div>
                      <Download className="h-4 w-4 shrink-0 text-[#B8923D]" />
                    </a>
                  ))}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 7: Photo and Video Gallery */}
        {project.gallery.length > 0 && (
          <section id="section-gallery" className="scroll-mt-36 space-y-6">
            <div className="border-b border-[#E2E8F0] pb-4">
              <p className="eyebrow-gold">Section 07 · Site Media</p>
              <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
                Photo &amp; Video Gallery
              </h2>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {project.gallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxMedia(item)}
                  className="group overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-white text-left transition-all hover:border-[#CBD5E0] hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F2C4F]">
                    <img
                      src={
                        item.type === "VIDEO"
                          ? item.thumbnailUrl || "/images/authentic/hero-card-bg-CBW7ZetO.jpg"
                          : item.url
                      }
                      alt={item.altText}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                    <span className="absolute bottom-2.5 right-2.5 rounded-[3px] bg-[#091D36]/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                      {item.kind}
                    </span>
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#B8923D]">
                      {item.category}
                    </span>
                    <p className="mt-1 text-sm font-semibold text-[#0F2C4F]">{item.caption}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Lightbox */}
      {lightboxMedia && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091D36]/92 p-4"
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-[6px] bg-white">
            <button
              type="button"
              onClick={() => setLightboxMedia(null)}
              aria-label="Close preview"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#0F2C4F] text-white hover:bg-[#091D36]"
            >
              <X className="h-5 w-5" />
            </button>
            {lightboxMedia.type === "VIDEO" && lightboxMedia.youtubeId ? (
              <div className="aspect-video bg-black">
                <iframe
                  title={lightboxMedia.caption}
                  src={`https://www.youtube.com/embed/${encodeURIComponent(lightboxMedia.youtubeId)}?autoplay=1&rel=0`}
                  className="h-full w-full"
                  allowFullScreen
                />
              </div>
            ) : (
              <img
                src={lightboxMedia.url}
                alt={lightboxMedia.caption}
                className="max-h-[75vh] w-full bg-[#091D36] object-contain"
              />
            )}
            <div className="p-5">
              <Badge tone="navy">{lightboxMedia.kind}</Badge>
              <p className="mt-2 text-sm font-semibold text-[#0F2C4F]">
                {lightboxMedia.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
