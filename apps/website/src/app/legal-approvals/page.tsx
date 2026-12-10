import React from "react";
import Link from "next/link";
import { CheckCircle2, ExternalLink, FileText, HelpCircle, Landmark, ShieldCheck } from "lucide-react";
import { Badge } from "@star-promoters/ui";
import { FinalCtaButtons } from "../../components/HomeCtaButtons";
import { PageHero } from "../../components/PageHero";
import { fetchLegalRegister, fetchPublicSettings } from "../../services/public-api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Legal & Approvals Register",
  description:
    "Verify DTCP approvals, TN-RERA registration numbers, our 5-step title clearance process, and registration document checklist.",
};

export default async function LegalApprovalsPage() {
  const [{ projects }, settings] = await Promise.all([
    fetchLegalRegister().catch(() => ({ projects: [] })),
    fetchPublicSettings(),
  ]);

  const fiveStages = [
    {
      step: "01",
      title: "Land Sourcing & Shortlisting",
      desc: "Seller identity, parent survey number, extent, road access, and ownership chain verified before advancing.",
    },
    {
      step: "02",
      title: "20-Parameter Valuation Audit",
      desc: "Location growth corridor, arterial access, fair market value, land classification, and development feasibility audited.",
    },
    {
      step: "03",
      title: "Independent Title Verification",
      desc: "Independent panel advocate verifies 30+ year title trace, Encumbrance Certificate (EC), Patta/Chitta, and zero litigation record.",
    },
    {
      step: "04",
      title: "Government DTCP & TN-RERA Approvals",
      desc: "No approval, no launch. DTCP layout sanction and TN-RERA registration verified prior to public booking.",
    },
    {
      step: "05",
      title: "Development & Pre-Launch Sign-Off",
      desc: "Roads, drainage, boundary stones, public document sets, and live inventory signed off internally.",
    },
  ];

  const docChecklist = [
    {
      when: "Before Booking",
      items:
        "Parent document trace, Encumbrance Certificate (EC), Patta/Chitta, DTCP approved layout plan, independent advocate title opinion",
    },
    {
      when: "At Booking / Reservation",
      items:
        "Official receipt voucher or online reservation reference (SP-RES-...), written allotment summary with plot no., extent in cents & sq.ft, and exact total price",
    },
    {
      when: "At Registration & After Sale",
      items:
        "Registered Sale Deed executed with our office team at Sub-Registrar Office, original parent link copies, and Patta transfer application support",
    },
  ];

  const faqs = [
    {
      q: "How can I verify Star Promoters' DTCP and TN-RERA numbers independently?",
      a: "Every Current, Upcoming, and Completed project lists its DTCP and TN-RERA number openly in the Approval Register below. You can click through directly to the Tamil Nadu TN-RERA portal (rera.tn.gov.in) or DTCP portal (tcp.tn.gov.in) to verify.",
    },
    {
      q: "Are original legal title documents shown before paying an advance?",
      a: "Yes. You can inspect the complete parent title set, EC, approved layout print, and advocate legal opinion at our site office or Coimbatore head office before making any payment.",
    },
    {
      q: "Does the ₹10,000 online reservation require signing an Agreement for Sale first?",
      a: "No. ₹10,000 is a reservation fee well below statutory thresholds and holds your selected plot for 5 days so you can visit the site and inspect documents before executing the Agreement for Sale.",
    },
    {
      q: "Can NRI buyers purchase residential plots online?",
      a: "Yes. Per FEMA regulations, NRIs may purchase residential DTCP-approved plots (agricultural land is never listed on this website) and pay through Indian banking channels (NRE/NRO UPI, net banking, or Indian cards).",
    },
    {
      q: "Who assists on registration day at the Sub-Registrar Office?",
      a: "Star Promoters' dedicated documentation executive accompanies every buyer to the Sub-Registrar Office and initiates Patta transfer immediately after deed registration.",
    },
    {
      q: "Are bank loans available on DTCP-approved plots?",
      a: "Most nationalized and private housing finance banks approve loans on DTCP & TN-RERA registered plots subject to individual borrower eligibility. Use the illustrative EMI calculator on each project page to estimate monthly outlay.",
    },
  ];

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="100% Title Transparency"
        title="Legal & Approvals Register"
        subtitle="Every project DTCP and RERA approved. Zero litigations since 2012. Cross-check every statutory registration directly on Tamil Nadu government portals."
        breadcrumbs={[{ label: "Legal & Approvals" }]}
        imageUrl="/images/authentic/DTCP-and-RERA-Registered-C8WEFboA.png"
      >
        <div className="flex flex-wrap gap-2.5">
          <a
            href="https://rera.tn.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[4px] border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            <span>TN-RERA Portal</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#B8923D]" />
          </a>
          <a
            href="https://tcp.tn.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[4px] border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20"
          >
            <span>TN DTCP Portal</span>
            <ExternalLink className="h-3.5 w-3.5 text-[#B8923D]" />
          </a>
        </div>
      </PageHero>

      <div className="container-editorial space-y-16 py-14">
        {/* Authoritative Approval Register Table */}
        <section>
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
              Public Project Approval Register
            </h2>
            <p className="mt-1 text-sm text-[#4A5568]">
              Synchronized directly from Star Promoters legal project records.
            </p>
          </div>

          <div className="overflow-x-auto rounded-[6px] border border-[#CBD5E0] bg-white">
            <table className="min-w-full divide-y divide-[#E2E8F0] text-left text-sm">
              <thead className="bg-[#0F2C4F] text-[11px] uppercase tracking-[0.1em] text-white">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Project Name</th>
                  <th className="px-5 py-3.5 font-semibold">Corridor / Area</th>
                  <th className="px-5 py-3.5 font-semibold">DTCP Approval No.</th>
                  <th className="px-5 py-3.5 font-semibold">TN-RERA Registration</th>
                  <th className="px-5 py-3.5 font-semibold">Lifecycle Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF2F7]">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-[#F7FAFC]">
                    <td className="px-5 py-4 font-bold text-[#0F2C4F]">
                      <Link href={`/projects/${p.slug}`} className="hover:underline">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-[#4A5568]">
                      {p.area}, {p.city}
                    </td>
                    <td className="tabular-metrics px-5 py-4 font-medium text-[#2D3748]">
                      {p.dtcpNo || "Available on request"}
                    </td>
                    <td className="px-5 py-4">
                      {p.reraNo ? (
                        <a
                          href="https://rera.tn.gov.in/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#0F2C4F] underline decoration-[#B8923D]"
                        >
                          {p.reraNo} <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-[#718096]">{p.approvalStatus}</span>
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        tone={
                          p.stage === "CURRENT"
                            ? "success"
                            : p.stage === "UPCOMING"
                              ? "gold-soft"
                              : "neutral"
                        }
                      >
                        {p.stage}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5-Stage Scrutiny */}
        <section className="border-t border-[#E2E8F0] pt-12">
          <p className="eyebrow-gold">Due Diligence Standard</p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
            50+ Checks Before We Offer a Single Square Foot
          </h2>
          <div className="mt-6 grid divide-y divide-[#E2E8F0] border-y border-[#E2E8F0] md:grid-cols-5 md:divide-x md:divide-y-0">
            {fiveStages.map((s) => (
              <div key={s.step} className="py-6 md:px-5 md:first:pl-0 md:last:pr-0">
                <span className="tabular-metrics text-xs font-bold uppercase tracking-[0.14em] text-[#B8923D]">
                  Stage {s.step}
                </span>
                <h3 className="mt-2 text-sm font-bold text-[#0F2C4F]">{s.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#4A5568]">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Document Checklist */}
        <section className="grid gap-6 md:grid-cols-3">
          {docChecklist.map((card) => (
            <div
              key={card.when}
              className="rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC] p-6"
            >
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2C4F]">
                <FileText className="h-5 w-5 text-[#B8923D]" />
                <span>{card.when}</span>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#4A5568]">{card.items}</p>
            </div>
          ))}
        </section>

        {/* Sub-Registrar Assurance Strip */}
        <section className="flex flex-col justify-between gap-6 rounded-[6px] border border-[#2F855A]/30 bg-[#E6F4EC] p-7 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <Landmark className="mt-0.5 h-6 w-6 shrink-0 text-[#1E5B3A]" />
            <div>
              <h3 className="text-lg font-bold text-[#0F2C4F]">
                We Accompany You to Registration &amp; Patta Transfer
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-[#2D3748]">
                Our documentation officer walks you through deed scrutiny, biometric registration at
                the Sub-Registrar Office, and Patta mutation. Ask to inspect the complete legal file
                during your site visit.
              </p>
            </div>
          </div>
          <ShieldCheck className="hidden h-10 w-10 shrink-0 text-[#1E5B3A] sm:block" />
        </section>

        {/* FAQ Ledger */}
        <section>
          <h2 className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-4 text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
            <HelpCircle className="h-6 w-6 text-[#B8923D]" />
            <span>Questions Buyers Ask About Title &amp; Registration</span>
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {faqs.map((faq) => (
              <div
                key={faq.q}
                className="rounded-[6px] border border-[#E2E8F0] bg-[#F7FAFC] p-6"
              >
                <h3 className="flex items-start gap-2.5 text-sm font-bold text-[#0F2C4F]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2F855A]" />
                  <span>{faq.q}</span>
                </h3>
                <p className="mt-2.5 pl-6 text-sm leading-relaxed text-[#4A5568]">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final Navy Conversion Box */}
        <section className="rounded-[6px] bg-[#0F2C4F] p-10 text-center text-white">
          <p className="eyebrow-gold">Document Verification</p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            Ask to See Original Approvals at Your Site Visit
          </h2>
          <p className="mx-auto mt-2.5 max-w-xl text-sm text-[#CBD5E0]">
            Schedule a guided visit to inspect the layout, survey stones, and complete parent
            document docket in person.
          </p>
          <div className="mt-6">
            <FinalCtaButtons
              phone={settings.companyFacts.phone || "75027 51555"}
              whatsappNumber={settings.companyFacts.whatsappNumber || "917502751555"}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
