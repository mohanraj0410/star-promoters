import React from "react";
import { PageHero } from "../../components/PageHero";
import { MediaGalleryClient } from "../../features/media/MediaGalleryClient";
import { fetchPublicMedia, fetchPublicProjects } from "../../services/public-api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Media Gallery & Customer Stories",
  description:
    "Site progress photos, walkthrough videos, handover celebrations, and consented customer stories from Star Promoters.",
};

export default async function MediaPage() {
  const [{ items }, { projects }] = await Promise.all([
    fetchPublicMedia().catch(() => ({ items: [] })),
    fetchPublicProjects().catch(() => ({ projects: [] })),
  ]);

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="Verified Site Visuals & Handovers"
        title="Media Gallery & Customer Voices"
        subtitle="Every actual site photograph displays its capture date and project tag; illustrations are explicitly labelled. Customer stories publish only with recorded written consent."
        breadcrumbs={[{ label: "Media" }]}
        imageUrl="/images/authentic/journey-card-4-CSLhwbeV.jpg"
      />

      <section className="container-editorial py-12 lg:py-16">
        <MediaGalleryClient
          items={items}
          projects={projects.map((p) => ({ id: p.id, name: p.name }))}
        />
      </section>
    </div>
  );
}
