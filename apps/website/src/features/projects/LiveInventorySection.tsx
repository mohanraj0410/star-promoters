"use client";

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  Calculator,
  CalendarCheck2,
  Grid3X3,
  List,
  Maximize2,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { PLOT_STATUS_TOKENS } from "@star-promoters/design-tokens";
import type { PlotDto, PublicPlotStatus } from "@star-promoters/types";
import {
  Button,
  DialogModal,
  EmptyState,
  Input,
  PlotStatusBadge,
  PlotStatusLegend,
  Skeleton,
} from "@star-promoters/ui";
import { formatIstDateTime, formatPaiseToInr } from "@star-promoters/utils";
import { useLeadModal } from "../../components/Providers";
import { trackWebsiteEvent } from "../../hooks/useLeadTracking";
import { fetchLivePlots } from "../../services/public-api";
import { ReservationModal } from "./ReservationModal";

export function LiveInventorySection({
  projectId,
  projectSlug,
  projectName,
  projectArea,
  phone,
  onSelectPlotForEmi,
}: {
  projectId: string;
  projectSlug: string;
  projectName: string;
  projectArea: string;
  phone: string;
  onSelectPlotForEmi: (plot: { plotNo: string; totalPriceRupees: number }) => void;
}) {
  const { openLeadModal } = useLeadModal();

  const [viewMode, setViewMode] = useState<"GRID" | "TABLE">("GRID");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [facingFilter, setFacingFilter] = useState<string>("ALL");
  const [minCents, setMinCents] = useState<string>("");
  const [maxCents, setMaxCents] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedPlot, setSelectedPlot] = useState<(PlotDto & { status: PublicPlotStatus }) | null>(
    null
  );
  const [reservePlot, setReservePlot] = useState<(PlotDto & { status: PublicPlotStatus }) | null>(
    null
  );
  const [layoutModalOpen, setLayoutModalOpen] = useState(false);

  // Poll authoritative plot availability every 30 seconds (Developer Notes Section 11)
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["live-plots", projectSlug],
    queryFn: () => fetchLivePlots(projectSlug),
    refetchInterval: 30_000,
  });

  const allPlots = data?.plots || [];

  const filteredPlots = useMemo(() => {
    return allPlots.filter((p) => {
      if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
      if (facingFilter !== "ALL" && p.facing !== facingFilter) return false;
      if (minCents && Number(p.sizeCents) < Number(minCents)) return false;
      if (maxCents && Number(p.sizeCents) > Number(maxCents)) return false;
      if (searchQuery.trim() && !p.plotNo.toLowerCase().includes(searchQuery.trim().toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [allPlots, statusFilter, facingFilter, minCents, maxCents, searchQuery]);

  const clearFilters = () => {
    setStatusFilter("ALL");
    setFacingFilter("ALL");
    setMinCents("");
    setMaxCents("");
    setSearchQuery("");
  };

  const hasActiveFilters =
    statusFilter !== "ALL" ||
    facingFilter !== "ALL" ||
    Boolean(minCents) ||
    Boolean(maxCents) ||
    Boolean(searchQuery);

  const isStale = data?.isStale ?? false;
  const gatewayEnabled = data?.gatewayEnabled ?? true;
  const zeroAvailableConfirmed = data && data.counts.available === 0;
  const canReserveOnline = !isStale && gatewayEnabled;

  const handleOpenPlot = (plot: PlotDto & { status: PublicPlotStatus }) => {
    setSelectedPlot(plot);
    trackWebsiteEvent("open_plot", { projectSlug, plotNo: plot.plotNo, status: plot.status });
    onSelectPlotForEmi({
      plotNo: plot.plotNo,
      totalPriceRupees: Math.round(plot.totalPricePaise / 100),
    });
  };

  return (
    <div
      id="live-inventory"
      className="scroll-mt-36 rounded-[6px] border border-[#CBD5E0] bg-white p-6 sm:p-8"
    >
      {/* Header & Freshness Timestamp */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E8F0] pb-6 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow-gold">Section 04 · Live Authoritative Inventory</p>
          <h2 className="mt-1 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
            Live Plot Availability — {projectName}
          </h2>
          <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-[#4A5568]">
            <span>
              Last confirmed:{" "}
              <strong className="tabular-metrics text-[#0F2C4F]">
                {data?.inventoryConfirmedAt
                  ? formatIstDateTime(data.inventoryConfirmedAt)
                  : "Checking..."}
              </strong>
            </span>
            <span>·</span>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1 font-semibold text-[#0F2C4F] hover:text-[#B8923D]"
            >
              <RefreshCw className={`h-3 w-3 ${isFetching ? "animate-spin" : ""}`} />
              <span>Refresh Availability</span>
            </button>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setLayoutModalOpen(true)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] border border-[#CBD5E0] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0F2C4F] transition-colors hover:border-[#0F2C4F] hover:bg-[#F7FAFC]"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#B8923D]" />
            <span>Layout Schematic</span>
          </button>

          <div
            className="inline-flex rounded-[4px] border border-[#CBD5E0] bg-[#F7FAFC] p-0.5"
            role="group"
            aria-label="Inventory view toggle"
          >
            <button
              type="button"
              onClick={() => setViewMode("GRID")}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[3px] px-3 text-xs font-semibold transition-colors ${
                viewMode === "GRID" ? "bg-[#0F2C4F] text-white" : "text-[#4A5568]"
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("TABLE")}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-[3px] px-3 text-xs font-semibold transition-colors ${
                viewMode === "TABLE" ? "bg-[#0F2C4F] text-white" : "text-[#4A5568]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status Legend with Counts */}
      <div className="mt-5">
        <PlotStatusLegend counts={data?.counts} />
      </div>

      {/* Stale / Gateway Unavailable / Zero Stock Alerts */}
      {(isError || isStale) && (
        <div className="mt-5 flex flex-col justify-between gap-4 rounded-[4px] border border-[#D69E2E] bg-[#FEF6DC] p-4 text-sm text-[#744210] sm:flex-row sm:items-center">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-bold">Please call to confirm availability.</p>
              <p className="text-xs">
                Live inventory confirmation is being refreshed by the site office. Online
                reservations are temporarily paused.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 gap-2">
            <a
              href={`tel:+91${phone.replace(/\D/g, "")}`}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[4px] bg-[#0F2C4F] px-3.5 py-2 text-xs font-semibold text-white"
            >
              <PhoneCall className="h-3.5 w-3.5" /> Call {phone}
            </a>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                openLeadModal({ mode: "REQUEST_CALLBACK", projectId, projectName, projectSlug })
              }
            >
              Request Call Back
            </Button>
          </div>
        </div>
      )}

      {!isStale && !gatewayEnabled && (
        <div className="mt-5 rounded-[4px] border border-[#C05621]/40 bg-[#C05621]/10 p-4 text-sm font-medium text-[#7B341E]">
          Online reservation is temporarily unavailable. Please call {phone} to hold a plot directly
          with our sales desk.
        </div>
      )}

      {zeroAvailableConfirmed && (
        <div className="mt-5 flex flex-col justify-between gap-3 rounded-[4px] border border-[#CBD5E0] bg-[#F7FAFC] p-4 sm:flex-row sm:items-center">
          <div>
            <p className="font-bold text-[#0F2C4F]">No plots are currently available.</p>
            <p className="text-xs text-[#4A5568]">
              Leave your number for an immediate callback if a reservation releases back to
              Available.
            </p>
          </div>
          <Button
            variant="gold"
            onClick={() =>
              openLeadModal({ mode: "REQUEST_CALLBACK", projectId, projectName, projectSlug })
            }
          >
            Request a Call Back
          </Button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="mt-6 grid gap-3 rounded-[4px] border border-[#E2E8F0] bg-[#F7FAFC] p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative">
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-[#718096]" />
          <Input
            aria-label="Search plot number"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Plot No..."
            className="pl-9"
          />
        </div>

        <select
          aria-label="Filter by plot status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[44px] rounded-[4px] border border-[#CBD5E0] bg-white px-3 text-sm text-[#1A202C]"
        >
          <option value="ALL">All Statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="BLOCKED">Blocked</option>
          <option value="ON_HOLD">On Hold</option>
          <option value="BOOKED">Booked</option>
          <option value="SOLD">Sold</option>
        </select>

        <select
          aria-label="Filter by facing direction"
          value={facingFilter}
          onChange={(e) => setFacingFilter(e.target.value)}
          className="min-h-[44px] rounded-[4px] border border-[#CBD5E0] bg-white px-3 text-sm text-[#1A202C]"
        >
          <option value="ALL">All Facings</option>
          {["N", "E", "S", "W", "NE", "NW", "SE", "SW"].map((f) => (
            <option key={f} value={f}>
              {f} Facing
            </option>
          ))}
        </select>

        <Input
          aria-label="Minimum cents"
          type="number"
          step="0.25"
          value={minCents}
          onChange={(e) => setMinCents(e.target.value)}
          placeholder="Min cents"
        />

        <Input
          aria-label="Maximum cents"
          type="number"
          step="0.25"
          value={maxCents}
          onChange={(e) => setMaxCents(e.target.value)}
          placeholder="Max cents"
        />

        <Button
          type="button"
          variant="outline"
          disabled={!hasActiveFilters}
          onClick={clearFilters}
        >
          Clear Filters
        </Button>
      </div>

      {/* Loading / Empty / Data Views */}
      <div className="mt-6">
        {isLoading ? (
          <div className="grid grid-cols-6 gap-2 md:grid-cols-12">
            {Array.from({ length: 24 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : filteredPlots.length === 0 ? (
          <EmptyState
            title="No plots match the selected filters"
            description="Adjust or clear your status, facing, or size filters to inspect all plots."
            action={
              <Button variant="outline" onClick={clearFilters}>
                Clear Filters
              </Button>
            }
          />
        ) : viewMode === "GRID" ? (
          /* Redbus-style Interactive Tile Grid: 6 per row mobile, 12 per row desktop */
          <div
            className="grid grid-cols-6 gap-2 md:grid-cols-12"
            role="grid"
            aria-label="Interactive Redbus-style plot availability grid"
          >
            {filteredPlots.map((plot) => {
              const token = PLOT_STATUS_TOKENS[plot.status] ?? PLOT_STATUS_TOKENS.AVAILABLE;
              return (
                <button
                  key={plot.id}
                  type="button"
                  onClick={() => handleOpenPlot(plot)}
                  title={`Plot ${plot.plotNo} — ${token.label} (${plot.sizeCents} cents, ${plot.facing})`}
                  aria-label={`Plot ${plot.plotNo}, ${token.label}, ${plot.sizeCents} cents, ${plot.facing} facing`}
                  className={`flex min-h-[50px] min-w-[44px] flex-col items-center justify-center rounded-[4px] border border-black/15 p-1 text-center transition-all duration-150 hover:scale-[1.04] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2C4F] focus-visible:ring-offset-1 ${token.bgClass} ${token.textClass}`}
                >
                  <span className="tabular-metrics text-xs font-bold leading-tight">
                    {plot.plotNo}
                  </span>
                  <span className="text-[9px] font-semibold uppercase tracking-tight opacity-90">
                    {token.shortCode}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          /* Desktop Table / Mobile Cards */
          <div>
            <div className="hidden overflow-x-auto rounded-[4px] border border-[#CBD5E0] md:block">
              <table className="min-w-full divide-y divide-[#E2E8F0] text-left text-sm">
                <thead className="bg-[#0F2C4F] text-[11px] uppercase tracking-[0.1em] text-white">
                  <tr>
                    <th className="px-4 py-3.5">Plot No.</th>
                    <th className="px-4 py-3.5">Size (Cents / Sq.ft)</th>
                    <th className="px-4 py-3.5">Facing</th>
                    <th className="px-4 py-3.5">Road Width</th>
                    <th className="px-4 py-3.5">Rate / Cent</th>
                    <th className="px-4 py-3.5">Total Price</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EDF2F7] bg-white">
                  {filteredPlots.map((plot) => (
                    <tr key={plot.id} className="hover:bg-[#F7FAFC]">
                      <td className="tabular-metrics px-4 py-3.5 font-bold text-[#0F2C4F]">
                        Plot {plot.plotNo}
                        {plot.corner && (
                          <span className="ml-1.5 text-[10px] font-semibold uppercase text-[#B8923D]">
                            (Corner)
                          </span>
                        )}
                      </td>
                      <td className="tabular-metrics px-4 py-3.5">
                        <span className="font-semibold text-[#0F2C4F]">{plot.sizeCents} cents</span>
                        <span className="block text-xs text-[#718096]">{plot.sizeSqft} sq.ft</span>
                      </td>
                      <td className="px-4 py-3.5">{plot.facing}</td>
                      <td className="tabular-metrics px-4 py-3.5">
                        {plot.roadWidthFt ? `${plot.roadWidthFt} ft` : "—"}
                      </td>
                      <td className="tabular-metrics px-4 py-3.5 font-medium">
                        {plot.pricingUnit === "PER_CENT"
                          ? `${formatPaiseToInr(plot.pricePerCentPaise)} / cent`
                          : "Per Home"}
                      </td>
                      <td className="tabular-metrics px-4 py-3.5 font-bold text-[#0F2C4F]">
                        {formatPaiseToInr(plot.totalPricePaise)}
                      </td>
                      <td className="px-4 py-3.5">
                        <PlotStatusBadge status={plot.status} />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleOpenPlot(plot)}>
                            Details
                          </Button>
                          {plot.status === "AVAILABLE" && canReserveOnline && (
                            <Button size="sm" variant="gold" onClick={() => setReservePlot(plot)}>
                              Reserve ₹10,000
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List */}
            <div className="space-y-3 md:hidden">
              {filteredPlots.map((plot) => (
                <div
                  key={plot.id}
                  className="rounded-[4px] border border-[#CBD5E0] bg-[#F7FAFC] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="tabular-metrics text-base font-bold text-[#0F2C4F]">
                      Plot {plot.plotNo}
                    </span>
                    <PlotStatusBadge status={plot.status} />
                  </div>
                  <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs text-[#4A5568]">
                    <div>
                      Size: <strong>{plot.sizeCents} cents</strong> ({plot.sizeSqft} sq.ft)
                    </div>
                    <div>
                      Facing: <strong>{plot.facing}</strong> · {plot.roadWidthFt || 30} ft road
                    </div>
                    <div>
                      Rate: <strong>{formatPaiseToInr(plot.pricePerCentPaise)}</strong>
                    </div>
                    <div>
                      Total:{" "}
                      <strong className="text-[#0F2C4F]">
                        {formatPaiseToInr(plot.totalPricePaise)}
                      </strong>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleOpenPlot(plot)}
                    >
                      Details
                    </Button>
                    {plot.status === "AVAILABLE" && canReserveOnline && (
                      <Button
                        size="sm"
                        variant="gold"
                        className="flex-1"
                        onClick={() => setReservePlot(plot)}
                      >
                        Reserve ₹10,000
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Plot Details Sheet / Modal */}
      {selectedPlot && (
        <DialogModal
          open={true}
          onClose={() => setSelectedPlot(null)}
          title={`Plot ${selectedPlot.plotNo} — ${projectName}`}
          description={`${projectArea} · ${selectedPlot.phase || "Approved Layout"}`}
        >
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-[4px] border border-[#E2E8F0] bg-[#F7FAFC] px-4 py-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#4A5568]">
                Authoritative Status
              </span>
              <PlotStatusBadge status={selectedPlot.status} showShortCode />
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-[4px] border border-[#E2E8F0] p-3.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Extent
                </span>
                <p className="tabular-metrics mt-1 font-bold text-[#0F2C4F]">
                  {selectedPlot.sizeCents} cents
                </p>
                <p className="tabular-metrics text-xs text-[#4A5568]">
                  {selectedPlot.sizeSqft} sq.ft
                </p>
              </div>
              <div className="rounded-[4px] border border-[#E2E8F0] p-3.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Facing &amp; Road
                </span>
                <p className="mt-1 font-bold text-[#0F2C4F]">{selectedPlot.facing} Facing</p>
                <p className="text-xs text-[#4A5568]">
                  {selectedPlot.roadWidthFt ? `${selectedPlot.roadWidthFt} ft road` : "Approved road"}
                  {selectedPlot.corner ? " · Corner" : ""}
                </p>
              </div>
              <div className="rounded-[4px] border border-[#E2E8F0] p-3.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Approved Rate
                </span>
                <p className="tabular-metrics mt-1 font-bold text-[#0F2C4F]">
                  {selectedPlot.pricingUnit === "PER_CENT"
                    ? `${formatPaiseToInr(selectedPlot.pricePerCentPaise)} / cent`
                    : "Per Home Package"}
                </p>
              </div>
              <div className="rounded-[4px] border border-[#0F2C4F]/25 bg-[#0F2C4F]/5 p-3.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Total Plot Price
                </span>
                <p className="tabular-metrics mt-1 text-base font-bold text-[#0F2C4F]">
                  {formatPaiseToInr(selectedPlot.totalPricePaise)}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              {selectedPlot.status === "AVAILABLE" && canReserveOnline ? (
                <Button
                  variant="gold"
                  className="flex-1"
                  onClick={() => {
                    const p = selectedPlot;
                    setSelectedPlot(null);
                    setReservePlot(p);
                  }}
                >
                  <ShieldCheck className="h-4 w-4" />
                  Reserve – ₹10,000
                </Button>
              ) : (
                <Button variant="outline" disabled className="flex-1">
                  {selectedPlot.status !== "AVAILABLE"
                    ? `Unavailable (${selectedPlot.status.replace("_", " ")})`
                    : "Online Reserve Paused — Call Office"}
                </Button>
              )}

              <Button
                variant="primary"
                className="flex-1"
                onClick={() => {
                  const p = selectedPlot;
                  setSelectedPlot(null);
                  openLeadModal({
                    mode: "BOOK_SITE_VISIT",
                    projectId,
                    projectName,
                    projectSlug,
                    plotId: p.id,
                    plotNo: p.plotNo,
                  });
                }}
              >
                <CalendarCheck2 className="h-4 w-4" />
                Book Site Visit
              </Button>
            </div>

            <a
              href="#emi-calculator"
              onClick={() => {
                onSelectPlotForEmi({
                  plotNo: selectedPlot.plotNo,
                  totalPriceRupees: Math.round(selectedPlot.totalPricePaise / 100),
                });
                setSelectedPlot(null);
              }}
              className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0F2C4F] underline hover:text-[#B8923D]"
            >
              <Calculator className="h-3.5 w-3.5" />
              Estimate monthly loan outlay for Plot {selectedPlot.plotNo}
            </a>
          </div>
        </DialogModal>
      )}

      {/* Full-screen Layout Map Modal (FR-INV-05) */}
      <DialogModal
        open={layoutModalOpen}
        onClose={() => setLayoutModalOpen(false)}
        title={`${projectName} — Approved Layout Schematic`}
        description="Interactive visual reference synced from authoritative PostgreSQL plot status"
        maxWidthClass="max-w-3xl"
      >
        <div className="space-y-4">
          <div className="overflow-x-auto rounded-[4px] border border-[#E2E8F0] bg-[#F7FAFC] p-4">
            <svg viewBox="0 0 220 180" className="mx-auto w-full max-w-xl">
              <rect x="0" y="0" width="220" height="180" fill="#EDF2F7" rx="4" />
              {allPlots
                .filter((p) => p.geometryJson && p.geometryJson.shapes.length > 0)
                .map((p) => {
                  const token = PLOT_STATUS_TOKENS[p.status] ?? PLOT_STATUS_TOKENS.AVAILABLE;
                  const firstRect = p.geometryJson?.shapes.find((s) => s.kind === "rect");
                  if (!firstRect || firstRect.kind !== "rect") return null;
                  return (
                    <g
                      key={p.id}
                      className="cursor-pointer"
                      onClick={() => {
                        setLayoutModalOpen(false);
                        handleOpenPlot(p);
                      }}
                    >
                      <rect
                        x={firstRect.x + 10}
                        y={firstRect.y + 10}
                        width={firstRect.width}
                        height={firstRect.height}
                        fill={token.hex}
                        fillOpacity="0.88"
                        stroke="#0F2C4F"
                        strokeWidth="1"
                      />
                      <text
                        x={firstRect.x + 10 + firstRect.width / 2}
                        y={firstRect.y + 10 + firstRect.height / 2}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#FFFFFF"
                        fontSize="10"
                        fontWeight="bold"
                      >
                        {p.plotNo}
                      </text>
                    </g>
                  );
                })}
            </svg>
            <p className="mt-2 text-center text-xs text-[#4A5568]">
              Click any spatial plot block above to inspect exact dimensions &amp; reserve.
            </p>
          </div>
          <PlotStatusLegend counts={data?.counts} />
        </div>
      </DialogModal>

      {/* ₹10,000 Online Reservation Stepper */}
      {reservePlot && (
        <ReservationModal
          open={true}
          onClose={() => setReservePlot(null)}
          mode="PLOT"
          projectId={projectId}
          projectName={projectName}
          projectSlug={projectSlug}
          plot={reservePlot}
          onBookedOrReleased={() => refetch()}
        />
      )}
    </div>
  );
}
