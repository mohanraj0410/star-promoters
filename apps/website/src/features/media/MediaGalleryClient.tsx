"use client";

import React, { useMemo, useState } from "react";
import { Play, X } from "lucide-react";
import { Badge, Button, EmptyState } from "@star-promoters/ui";
import { formatIstDate } from "@star-promoters/utils";

export interface MediaGalleryItem {
  id: string;
  type: "PHOTO" | "VIDEO";
  url: string;
  thumbnailUrl?: string | null;
  youtubeId?: string | null;
  category: string;
  caption: string;
  altText: string;
  description?: string | null;
  kind: "ACTUAL" | "ILLUSTRATION" | "PLANNED";
  capturedOn?: string | null;
  project?: { id: string; name: string; slug: string; area: string } | null;
}

const CATEGORIES = ["All", "Customer Stories", "Handovers", "Site Photos", "Events", "Team"];

export function MediaGalleryClient({
  items,
  projects,
}: {
  items: MediaGalleryItem[];
  projects: Array<{ id: string; name: string }>;
}) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedProjectId, setSelectedProjectId] = useState("ALL");
  const [lightboxItem, setLightboxItem] = useState<MediaGalleryItem | null>(null);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (selectedCategory !== "All" && item.category !== selectedCategory) return false;
      if (selectedProjectId !== "ALL" && item.project?.id !== selectedProjectId) return false;
      return true;
    });
  }, [items, selectedCategory, selectedProjectId]);

  return (
    <div className="space-y-10">
      {/* Architectural Filters */}
      <div className="flex flex-col gap-4 border-b border-[#E2E8F0] pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Media category filter">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] rounded-[4px] border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                selectedCategory === cat
                  ? "border-[#0F2C4F] bg-[#0F2C4F] text-white"
                  : "border-[#CBD5E0] bg-white text-[#2D3748] hover:border-[#0F2C4F]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter media by project"
          value={selectedProjectId}
          onChange={(e) => setSelectedProjectId(e.target.value)}
          className="min-h-[42px] rounded-[4px] border border-[#CBD5E0] bg-white px-3.5 text-sm text-[#0F2C4F]"
        >
          <option value="ALL">All Projects</option>
          {projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Gallery Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No media items match this filter"
          description="Clear category or project filters to inspect all Star Promoters site photos, handovers, and customer stories."
          action={
            <Button
              variant="outline"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedProjectId("ALL");
              }}
            >
              Clear Filters
            </Button>
          }
        />
      ) : (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="group flex flex-col overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-white text-left transition-all hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2C4F]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F2C4F]">
                <img
                  src={
                    item.type === "VIDEO"
                      ? item.thumbnailUrl || "/images/authentic/hero-card-bg-CBW7ZetO.jpg"
                      : item.url
                  }
                  alt={item.altText}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  loading="lazy"
                />
                {item.type === "VIDEO" && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#091D36]/35">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#B8923D] text-[#0F2C4F] shadow-lg">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                  </span>
                )}
                <span className="absolute bottom-2.5 right-2.5 rounded-[3px] bg-[#091D36]/85 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-white">
                  {item.kind === "ACTUAL"
                    ? "Actual Photo"
                    : item.kind === "ILLUSTRATION"
                      ? "Illustration"
                      : "Planned Feature"}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="navy-soft">{item.category}</Badge>
                  {item.project && <Badge tone="gold-soft">{item.project.name}</Badge>}
                </div>
                <p className="mt-3 flex-1 text-sm font-medium leading-relaxed text-[#0F2C4F]">
                  {item.caption}
                </p>
                {item.capturedOn && (
                  <div className="tabular-metrics mt-3 border-t border-[#EDF2F7] pt-2.5 text-xs text-[#718096]">
                    Captured: {formatIstDate(item.capturedOn)}
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Full-Screen Lightbox */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Media preview"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091D36]/92 p-4"
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-[6px] bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close media preview"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#0F2C4F] text-white hover:bg-[#091D36]"
            >
              <X className="h-5 w-5" />
            </button>
            {lightboxItem.type === "VIDEO" && lightboxItem.youtubeId ? (
              <div className="aspect-video w-full bg-black">
                <iframe
                  title={lightboxItem.caption}
                  src={`https://www.youtube.com/embed/${encodeURIComponent(lightboxItem.youtubeId)}?autoplay=1&rel=0`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : (
              <img
                src={lightboxItem.url}
                alt={lightboxItem.altText}
                className="max-h-[75vh] w-full bg-[#091D36] object-contain"
              />
            )}
            <div className="p-5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="navy-soft">{lightboxItem.category}</Badge>
                <Badge tone="gold-soft">{lightboxItem.kind}</Badge>
                {lightboxItem.project && <Badge tone="neutral">{lightboxItem.project.name}</Badge>}
              </div>
              <p className="mt-2.5 text-base font-semibold text-[#0F2C4F]">
                {lightboxItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
