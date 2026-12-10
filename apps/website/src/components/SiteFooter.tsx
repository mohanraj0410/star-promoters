import React from "react";
import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, PhoneCall, ShieldCheck } from "lucide-react";
import { buildWhatsAppLink } from "@star-promoters/utils";
import type { PublicSiteSettings } from "../lib/types";

export function SiteFooter({ settings }: { settings: PublicSiteSettings }) {
  const facts = settings.companyFacts;
  const locations = facts.projectLocations || [
    "Pappampatti",
    "Chettipalayam",
    "Kinathukadavu",
    "Pollachi",
    "Othakalmandapam",
    "Solavampalayam",
  ];

  const whatsappHref = buildWhatsAppLink(
    facts.whatsappNumber || "917502751555",
    "Hi, I am interested in Star Promoters plots in Coimbatore (web-footer)"
  );

  return (
    <footer className="border-t border-[#1B3F6B] bg-[#0F2C4F] pb-20 text-[#CBD5E0] md:pb-0">
      <div className="container-editorial py-14 lg:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column (4 cols) */}
          <div className="space-y-5 lg:col-span-4 lg:pr-8">
            <img
              src="/images/authentic/logo-white-DOnIwDYq.png"
              alt="Star Promoters Official Logo"
              className="h-11 w-auto object-contain"
            />
            <p className="text-sm font-semibold leading-snug text-white">{facts.legalName}</p>
            <p className="text-sm leading-relaxed text-[#CBD5E0]">
              South Coimbatore&apos;s trusted real estate developer since{" "}
              {facts.establishedYear || 2012}. Every plotted layout undergoes 50+ legal checks and
              transparent DTCP &amp; TN-RERA compliance.
            </p>
            <Link
              href="/legal-approvals"
              className="inline-flex items-center gap-2 rounded-[4px] border border-[#B8923D]/45 bg-white/5 px-3.5 py-2 text-xs font-semibold text-[#F6E0A8] transition-colors hover:bg-white/10"
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#B8923D]" />
              <span>Verify All DTCP &amp; RERA Approvals</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#B8923D]" />
            </Link>
          </div>

          {/* Navigation Links (3 cols) */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8923D]">
              Company &amp; Portfolio
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {[
                { href: "/about", label: "About Star Promoters" },
                { href: "/about/our-journey", label: "Our Journey (2012–2026)" },
                { href: "/about/teams", label: "Leadership & Teams" },
                { href: "/projects", label: "Current & Upcoming Projects" },
                { href: "/legal-approvals", label: "Legal & Approvals Register" },
                { href: "/media", label: "Media & Customer Stories" },
                { href: "/channel-partners", label: "Channel Partners" },
                { href: "/careers", label: "Careers" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Project Locations & Legal Policies (2 cols) */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8923D]">
              Growth Corridors
            </h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {locations.map((loc) => (
                <li key={loc}>
                  <Link
                    href={`/projects?area=${encodeURIComponent(loc)}`}
                    className="transition-colors hover:text-white"
                  >
                    {loc}
                  </Link>
                </li>
              ))}
            </ul>

            <h4 className="mt-8 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8923D]">
              Policies
            </h4>
            <ul className="mt-3 space-y-2 text-xs">
              <li>
                <Link href="/reservation-terms" className="transition-colors hover:text-white">
                  ₹10,000 Reservation Terms
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-white">
                  Privacy Policy (DPDP 2023)
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-white">
                  Terms of Use
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Social (3 cols) */}
          <div className="space-y-4 lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#B8923D]">
              Head Office
            </h3>
            <div className="space-y-3 text-sm">
              <p className="flex items-start gap-2.5 text-xs leading-relaxed">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B8923D]" />
                <span>{facts.officeAddress}</span>
              </p>
              <p className="flex items-center gap-2.5 font-semibold tabular-nums text-white">
                <PhoneCall className="h-4 w-4 shrink-0 text-[#B8923D]" />
                <a
                  href={`tel:+91${(facts.phone || "7502751555").replace(/\D/g, "")}`}
                  className="hover:underline"
                >
                  +91 {facts.phone || "75027 51555"}
                </a>
              </p>
              <p className="flex items-center gap-2.5 text-xs">
                <Mail className="h-4 w-4 shrink-0 text-[#B8923D]" />
                <a href={`mailto:${facts.email || "admin@starpromoters.in"}`} className="hover:text-white">
                  {facts.email || "admin@starpromoters.in"}
                </a>
              </p>
              <p className="flex items-start gap-2.5 text-xs">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#B8923D]" />
                <span>{facts.officeHours || "Mon – Sat: 9:30 AM – 6:30 PM · Sun by appointment"}</span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[4px] bg-[#2F855A] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#276749]"
              >
                WhatsApp <ArrowUpRight className="h-3 w-3" />
              </a>
              <a
                href="https://www.instagram.com/starpromoterscbe/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[4px] border border-white/25 px-3 py-1.5 text-xs text-white transition-colors hover:bg-white/10"
              >
                Instagram
              </a>
              <a
                href="https://www.youtube.com/@starpromoterscbe"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-[4px] border border-white/25 px-3 py-1.5 text-xs text-white transition-colors hover:bg-white/10"
              >
                YouTube
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-6 text-xs text-[#94A3B8] sm:flex-row sm:items-center">
          <p>
            © {new Date().getFullYear()} {facts.legalName}. All rights reserved.
          </p>
          <p>All prices in Indian Rupees (₹) · All timestamps in IST (Asia/Kolkata)</p>
        </div>
      </div>
    </footer>
  );
}
