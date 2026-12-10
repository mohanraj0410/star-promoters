import { apiRequest } from "@star-promoters/api-client";
import type {
  LivePlotsPayload,
  PublicProjectDetail,
  PublicProjectSummary,
  PublicSiteSettings,
} from "../lib/types";

export async function fetchPublicSettings(): Promise<PublicSiteSettings> {
  try {
    return await apiRequest<PublicSiteSettings>("/api/settings/public");
  } catch {
    return {
      companyFacts: {
        legalName: "Star Promoters and Town City Developers Pvt. Ltd.",
        officeAddress: "Pothanur, Chettipalayam Road, Coimbatore, Tamil Nadu",
        establishedYear: 2012,
        phone: "75027 51555",
        whatsappNumber: "917502751555",
        email: "admin@starpromoters.in",
        officeHours: "Mon – Sat: 9:30 AM – 6:30 PM · Sun by appointment",
        heroImageUrl: "/images/authentic/star-hi-tech-city-DZAmVk3J.jpg",
        founderVideoYoutubeId: "dQw4w9WgXcQ",
        founderVideoThumbnailUrl: "/images/authentic/hero-card-bg-CBW7ZetO.jpg",
        founderName: "Venkatesan. P",
        founderTitle: "Founder and CEO of Star Promoters",
        visitSlots: ["10:00 AM", "11:30 AM", "02:30 PM", "04:30 PM"],
        projectLocations: [
          "Pappampatti",
          "Chettipalayam",
          "Kinathukadavu",
          "Pollachi",
          "Othakalmandapam",
          "Solavampalayam",
        ],
        budgetBands: ["Below ₹6 lakh", "₹6–10 lakh", "₹10–20 lakh", "₹20–35 lakh", "Above ₹35 lakh"],
        entryPriceText: "Plots from ₹5.50 lakh; homes from ₹32 lakh",
      },
      homepageStats: { items: [] },
      seoConfig: { allowIndexing: false },
      gatewayEnabled: true,
    };
  }
}

export async function fetchPublicProjects(params?: {
  stage?: string;
  area?: string;
  featured?: boolean;
}): Promise<{
  projects: PublicProjectSummary[];
  comingSoonAreas: string[];
  comingSoonBanner: string | null;
}> {
  const qs = new URLSearchParams();
  if (params?.stage) qs.set("stage", params.stage);
  if (params?.area) qs.set("area", params.area);
  if (params?.featured) qs.set("featured", "true");
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest(`/api/projects${suffix}`);
}

export async function fetchProjectDetail(slug: string): Promise<{ project: PublicProjectDetail }> {
  return apiRequest(`/api/projects/${encodeURIComponent(slug)}`);
}

export async function fetchLivePlots(
  slug: string,
  filters?: { status?: string; facing?: string; minCents?: string; maxCents?: string; search?: string }
): Promise<LivePlotsPayload> {
  const qs = new URLSearchParams();
  if (filters?.status && filters.status !== "ALL") qs.set("status", filters.status);
  if (filters?.facing && filters.facing !== "ALL") qs.set("facing", filters.facing);
  if (filters?.minCents) qs.set("min_cents", filters.minCents);
  if (filters?.maxCents) qs.set("max_cents", filters.maxCents);
  if (filters?.search) qs.set("search", filters.search);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest(`/api/projects/${encodeURIComponent(slug)}/plots${suffix}`);
}

export async function fetchLegalRegister(): Promise<{
  projects: Array<{
    id: string;
    slug: string;
    name: string;
    area: string;
    city: string;
    stage: string;
    approvalStatus: string;
    dtcpNo?: string | null;
    reraNo?: string | null;
  }>;
}> {
  return apiRequest("/api/legal-register");
}

export async function fetchPublicTeam(): Promise<{
  members: Array<{
    id: string;
    group: "LEADERSHIP" | "CONSTRUCTION" | "SALES" | "OFFICE";
    name: string;
    title: string;
    shortBio?: string | null;
    photoUrl: string;
    isGroupPhoto: boolean;
  }>;
}> {
  return apiRequest("/api/team/public");
}

export async function fetchPublicMedia(params?: {
  project?: string;
  category?: string;
  tag?: string;
}): Promise<{
  items: Array<{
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
  }>;
}> {
  const qs = new URLSearchParams();
  if (params?.project) qs.set("project", params.project);
  if (params?.category) qs.set("category", params.category);
  if (params?.tag) qs.set("tag", params.tag);
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return apiRequest(`/api/media${suffix}`);
}

export async function fetchActiveTerms() {
  return apiRequest<{
    terms: { id: string; version: string; title: string; body: string; effectiveFrom: string } | null;
  }>("/api/terms/active");
}
