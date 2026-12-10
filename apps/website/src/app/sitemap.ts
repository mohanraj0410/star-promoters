import type { MetadataRoute } from "next";
import { fetchPublicProjects } from "../services/public-api";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_WEBSITE_URL || "https://starpromoterscbe.com";
  const staticPaths = [
    "",
    "/about",
    "/about/our-journey",
    "/about/teams",
    "/projects",
    "/legal-approvals",
    "/media",
    "/contact",
    "/channel-partners",
    "/careers",
    "/reservation-terms",
    "/privacy",
    "/terms",
  ];

  const { projects } = await fetchPublicProjects().catch(() => ({ projects: [] }));

  return [
    ...staticPaths.map((p) => ({
      url: `${baseUrl}${p}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: p === "" ? 1.0 : 0.8,
    })),
    ...projects
      .filter((p) => p.stage !== "COMING_SOON")
      .map((p) => ({
        url: `${baseUrl}/projects/${p.slug}`,
        lastModified: new Date(),
        changeFrequency: "daily" as const,
        priority: 0.9,
      })),
  ];
}
