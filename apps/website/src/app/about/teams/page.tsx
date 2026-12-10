import React from "react";
import Link from "next/link";
import { ArrowRight, Building, Handshake, ShieldCheck, Users } from "lucide-react";
import { PageHero } from "../../../components/PageHero";
import { fetchPublicMedia, fetchPublicTeam } from "../../../services/public-api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Our Teams",
  description:
    "Meet Star Promoters leadership, site construction engineering team, Coimbatore office care team, and sales partners.",
};

export default async function OurTeamsPage() {
  const [{ members }, { items: teamPhotos }] = await Promise.all([
    fetchPublicTeam().catch(() => ({ members: [] })),
    fetchPublicMedia({ tag: "team" }).catch(() => ({ items: [] })),
  ]);

  const leaders = members.filter((m) => m.group === "LEADERSHIP");
  const construction = members.filter((m) => m.group === "CONSTRUCTION");
  const salesPartners = members.filter((m) => m.group === "SALES");
  const officeTeam = members.filter((m) => m.group === "OFFICE");

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="People Behind Every Clear Title"
        title="Leadership, Engineering & Client Care Teams"
        subtitle="Real civil engineers, legal title specialists, documentation officers, and channel partners operating from our Pothanur head office."
        breadcrumbs={[
          { label: "About Us", href: "/about" },
          { label: "Our Teams" },
        ]}
        imageUrl="/images/authentic/reason-05-support-B1vieq_O.jpg"
      />

      <div className="container-editorial space-y-16 py-14">
        {/* Leadership */}
        <section>
          <div className="mb-6 flex items-center gap-2.5 border-b border-[#E2E8F0] pb-4">
            <ShieldCheck className="h-5 w-5 text-[#B8923D]" />
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
              Executive Leadership &amp; Title Advisory
            </h2>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            {leaders.map((leader) => (
              <div
                key={leader.id}
                className="grid overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC] sm:grid-cols-12"
              >
                <div className="bg-[#0F2C4F] sm:col-span-4">
                  <img
                    src={leader.photoUrl}
                    alt={leader.name}
                    className="h-full min-h-[160px] w-full object-cover"
                  />
                </div>
                <div className="flex flex-col justify-center p-6 sm:col-span-8">
                  <div className="eyebrow-gold">{leader.title}</div>
                  <h3 className="mt-1.5 text-xl font-bold text-[#0F2C4F]">{leader.name}</h3>
                  {leader.shortBio && (
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4A5568]">
                      {leader.shortBio}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Construction & Documentation Care */}
        <section className="grid gap-8 md:grid-cols-2">
          {construction.map((team) => (
            <div
              key={team.id}
              className="overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-white"
            >
              <img
                src={team.photoUrl}
                alt={team.name}
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="p-6">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#B8923D]">
                  <Building className="h-4 w-4" />
                  <span>Civil &amp; Site Engineering</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-[#0F2C4F]">{team.name}</h3>
                <p className="mt-0.5 text-xs font-semibold text-[#718096]">{team.title}</p>
                {team.shortBio && (
                  <p className="mt-3 text-sm leading-relaxed text-[#4A5568]">{team.shortBio}</p>
                )}
              </div>
            </div>
          ))}

          {officeTeam.map((team) => (
            <div
              key={team.id}
              className="overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-white"
            >
              <img
                src={team.photoUrl}
                alt={team.name}
                className="aspect-[16/9] w-full object-cover"
              />
              <div className="p-6">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#B8923D]">
                  <Users className="h-4 w-4" />
                  <span>Documentation &amp; Customer Care</span>
                </div>
                <h3 className="mt-2 text-lg font-bold text-[#0F2C4F]">{team.name}</h3>
                <p className="mt-0.5 text-xs font-semibold text-[#718096]">{team.title}</p>
                {team.shortBio && (
                  <p className="mt-3 text-sm leading-relaxed text-[#4A5568]">{team.shortBio}</p>
                )}
              </div>
            </div>
          ))}
        </section>

        {/* Sales Partners (PRD: Group card only, link to /channel-partners) */}
        {salesPartners.length > 0 && (
          <section className="overflow-hidden rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC]">
            <div className="grid items-center md:grid-cols-12">
              <div className="bg-[#0F2C4F] md:col-span-5">
                <img
                  src={salesPartners[0].photoUrl}
                  alt="30+ sales partners across Tamil Nadu"
                  className="aspect-[16/10] h-full w-full object-cover"
                />
              </div>
              <div className="space-y-3 p-7 md:col-span-7 md:p-9">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#B8923D]">
                  <Handshake className="h-4 w-4" />
                  <span>Partner Network</span>
                </div>
                <h3 className="text-2xl font-bold tracking-tight text-[#0F2C4F]">
                  30+ Sales Partners Across Tamil Nadu
                </h3>
                <p className="text-sm leading-relaxed text-[#4A5568]">
                  {salesPartners[0].shortBio ||
                    "Authorized external sales partners supporting guided site visits and verified documentation."}
                </p>
                <div className="pt-2">
                  <Link
                    href="/channel-partners"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#0F2C4F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A1E37]"
                  >
                    <span>Become a Channel Partner</span>
                    <ArrowRight className="h-4 w-4 text-[#B8923D]" />
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Team Gallery */}
        {teamPhotos.length > 0 && (
          <section>
            <h2 className="border-b border-[#E2E8F0] pb-4 text-xl font-bold text-[#0F2C4F]">
              Team at Work &amp; Site Handovers
            </h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {teamPhotos.slice(0, 12).map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-[6px] border border-[#E2E8F0] bg-white"
                >
                  <img
                    src={item.url}
                    alt={item.altText}
                    className="aspect-[16/10] w-full object-cover"
                    loading="lazy"
                  />
                  <p className="p-3.5 text-xs leading-relaxed text-[#4A5568]">{item.caption}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
