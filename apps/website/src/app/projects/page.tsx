import React from "react";
import { PageHero } from "../../components/PageHero";
import { ProjectsListingClient } from "../../features/projects/ProjectsListingClient";
import { fetchPublicProjects, fetchPublicSettings } from "../../services/public-api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Projects — Current, Upcoming & Completed Layouts",
  description:
    "Browse DTCP & TN-RERA approved residential plots and homes across Pappampatti, Chettipalayam, Kinathukadavu, Pollachi, Othakalmandapam, and Solavampalayam.",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; stage?: string; area?: string }>;
}) {
  const sp = await searchParams;
  const tabRaw = (sp.stage || sp.tab || "CURRENT").toUpperCase();
  const initialTab =
    tabRaw === "UPCOMING" || tabRaw === "COMPLETED" ? tabRaw : "CURRENT";

  const [projectsRes, settings] = await Promise.all([
    fetchPublicProjects().catch(() => ({
      projects: [],
      comingSoonAreas: [],
      comingSoonBanner: null,
    })),
    fetchPublicSettings(),
  ]);

  const locations = settings.companyFacts.projectLocations || [
    "Pappampatti",
    "Chettipalayam",
    "Kinathukadavu",
    "Pollachi",
    "Othakalmandapam",
    "Solavampalayam",
  ];

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="Coimbatore Portfolio"
        title="Approved Layouts & Homes"
        subtitle="Select any Current project to inspect live plot-by-plot availability, transparent per-cent pricing, public legal documents, and instant ₹10,000 online reservation."
        breadcrumbs={[{ label: "Projects" }]}
        imageUrl="/images/authentic/star-hi-tech-city-DZAmVk3J.jpg"
      />

      <section className="container-editorial py-12 lg:py-16">
        <ProjectsListingClient
          projects={projectsRes.projects}
          comingSoonAreas={projectsRes.comingSoonAreas}
          locations={locations}
          initialTab={initialTab}
          initialArea={sp.area || "All"}
        />
      </section>
    </div>
  );
}
