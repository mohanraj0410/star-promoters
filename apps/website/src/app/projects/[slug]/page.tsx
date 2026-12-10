import React from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ProjectDetailClient } from "../../../features/projects/ProjectDetailClient";
import { fetchProjectDetail, fetchPublicSettings } from "../../../services/public-api";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (["current", "upcoming", "completed", "fast-selling"].includes(slug)) {
    return { title: "Projects" };
  }

  try {
    const { project } = await fetchProjectDetail(slug);
    return {
      title: project.seoTitle || `${project.name} – Plots in ${project.area}, Coimbatore | Star Promoters`,
      description:
        project.seoDescription ||
        `${project.name} in ${project.area}, ${project.city}. Verified approvals and transparent plot information.`,
    };
  } catch {
    return { title: "Project Not Found" };
  }
}

export default async function DynamicProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  // Support legacy routes from starpromoterscbe.com cleanly
  if (slug === "current" || slug === "fast-selling") redirect("/projects?tab=current");
  if (slug === "upcoming") redirect("/projects?tab=upcoming");
  if (slug === "completed") redirect("/projects?tab=completed");

  let project;
  try {
    const res = await fetchProjectDetail(slug);
    project = res.project;
  } catch {
    notFound();
  }

  const settings = await fetchPublicSettings();

  // Structured Data: Place / Offer ONLY on Current projects (Developer Notes Section 12)
  const structuredData =
    project.stage === "CURRENT"
      ? {
          "@context": "https://schema.org",
          "@type": "Place",
          name: project.name,
          address: {
            "@type": "PostalAddress",
            streetAddress: project.address,
            addressLocality: project.area,
            addressRegion: "TN",
            addressCountry: "IN",
          },
          ...(project.pricePerCentFromPaise
            ? {
                offers: {
                  "@type": "Offer",
                  priceCurrency: "INR",
                  price: Math.round(project.pricePerCentFromPaise / 100),
                  availability: "https://schema.org/InStock",
                },
              }
            : {}),
        }
      : null;

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      )}
      <ProjectDetailClient
        project={project}
        phone={settings.companyFacts.phone || "75027 51555"}
      />
    </>
  );
}
