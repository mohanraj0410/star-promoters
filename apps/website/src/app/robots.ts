import type { MetadataRoute } from "next";
import { fetchPublicSettings } from "../services/public-api";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await fetchPublicSettings();
  const baseUrl = process.env.NEXT_PUBLIC_WEBSITE_URL || "https://starpromoterscbe.com";

  if (!settings.seoConfig?.allowIndexing) {
    return {
      rules: [{ userAgent: "*", disallow: "/" }],
    };
  }

  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
