import React from "react";
import type { Metadata } from "next";
import { Inter, Noto_Sans_Tamil } from "next/font/google";
import { MobileActionBar } from "../components/MobileActionBar";
import { WebsiteProviders } from "../components/Providers";
import { SiteFooter } from "../components/SiteFooter";
import { SiteHeader } from "../components/SiteHeader";
import { fetchPublicProjects, fetchPublicSettings } from "../services/public-api";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const notoSansTamil = Noto_Sans_Tamil({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-tamil",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await fetchPublicSettings();
  const allowIndex = settings.seoConfig?.allowIndexing === true;

  return {
    title: {
      default: "Star Promoters — DTCP & TN-RERA Approved Plots & Homes in Coimbatore",
      template: "%s | Star Promoters Coimbatore",
    },
    description:
      "Trusted since 2012 across South Coimbatore. Explore live plot availability, verified DTCP & RERA approvals, transparent per-cent pricing, and online ₹10,000 plot reservation.",
    robots: allowIndex
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: "Star Promoters and Town City Developers Pvt. Ltd.",
      title: "Star Promoters — Clear Title. Zero Litigation. 14 Years.",
      description:
        "DTCP & TN-RERA approved residential plots and custom homes across Coimbatore corridors since 2012.",
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [settings, projectsData] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicProjects().catch(() => ({ projects: [], comingSoonAreas: [], comingSoonBanner: null })),
  ]);

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings.companyFacts.legalName || "Star Promoters and Town City Developers Pvt. Ltd.",
    url: process.env.NEXT_PUBLIC_WEBSITE_URL || "https://starpromoterscbe.com",
    telephone: `+91-${(settings.companyFacts.phone || "7502751555").replace(/\s+/g, "")}`,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Pothanur, Chettipalayam Road",
      addressLocality: "Coimbatore",
      addressRegion: "TN",
      addressCountry: "IN",
    },
    sameAs: [
      "https://www.instagram.com/starpromoterscbe/",
      "https://www.youtube.com/@starpromoterscbe",
    ],
  };

  return (
    <html lang="en" className={`${inter.variable} ${notoSansTamil.variable}`}>
      <body className="min-h-screen bg-[#F7FAFC] font-sans text-[#2D3748] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <WebsiteProviders settings={settings} projects={projectsData.projects}>
          <SiteHeader phone={settings.companyFacts.phone || "75027 51555"} />
          <main id="main-content">{children}</main>
          <SiteFooter settings={settings} />
          <MobileActionBar
            phone={settings.companyFacts.phone || "75027 51555"}
            whatsappNumber={settings.companyFacts.whatsappNumber || "917502751555"}
          />
        </WebsiteProviders>
      </body>
    </html>
  );
}
