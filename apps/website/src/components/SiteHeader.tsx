"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, CalendarCheck2, ChevronDown, Menu, PhoneCall, X } from "lucide-react";
import { cn } from "@star-promoters/ui";
import { useLeadModal } from "./Providers";

export function SiteHeader({ phone }: { phone: string }) {
  const pathname = usePathname();
  const { openLeadModal } = useLeadModal();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [projectsOpen, setProjectsOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setAboutOpen(false);
    setProjectsOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white shadow-[0_1px_4px_rgba(15,44,79,0.04)]">
      <div className="container-editorial flex h-[74px] items-center justify-between gap-3 sm:h-[82px]">
        {/* Official Brand Logo */}
        <Link
          href="/"
          className="flex shrink-0 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F2C4F]"
          aria-label="Star Promoters Home"
        >
          <img
            src="/images/authentic/logo-primary-CcX9Li4_.png"
            alt="Star Promoters — Real Estate & Town City Developers"
            className="h-9 w-auto object-contain sm:h-11"
          />
        </Link>

        {/* Desktop Primary Navigation (clean architectural spacing) */}
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Main navigation">
          <Link
            href="/"
            className={cn(
              "relative py-2 text-[14px] tracking-[0.01em] transition-colors",
              isActive("/")
                ? "font-semibold text-[#0F2C4F]"
                : "font-medium text-[#4A5568] hover:text-[#0F2C4F]"
            )}
          >
            Home
            {isActive("/") && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B8923D]" aria-hidden="true" />
            )}
          </Link>

          {/* About Us Dropdown */}
          <div
            className="relative"
            onMouseEnter={() => setAboutOpen(true)}
            onMouseLeave={() => setAboutOpen(false)}
          >
            <button
              type="button"
              onClick={() => setAboutOpen((v) => !v)}
              aria-expanded={aboutOpen}
              className={cn(
                "relative inline-flex items-center gap-1 py-2 text-[14px] tracking-[0.01em] transition-colors",
                isActive("/about")
                  ? "font-semibold text-[#0F2C4F]"
                  : "font-medium text-[#4A5568] hover:text-[#0F2C4F]"
              )}
            >
              About Us
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", aboutOpen && "rotate-180")} />
              {isActive("/about") && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B8923D]" aria-hidden="true" />
              )}
            </button>
            {aboutOpen && (
              <div className="absolute left-0 top-full w-64 pt-2">
                <div className="rounded-[4px] border border-[#E2E8F0] bg-white p-1.5 shadow-[0_12px_32px_rgba(15,44,79,0.10)]">
                  <Link
                    href="/about"
                    onClick={() => setAboutOpen(false)}
                    className="block rounded-[4px] px-3.5 py-2.5 text-sm font-medium text-[#0F2C4F] transition-colors hover:bg-[#F7FAFC]"
                  >
                    <div>About Star Promoters</div>
                    <div className="text-[11px] font-normal text-[#718096]">14+ years of clear titles since 2012</div>
                  </Link>
                  <Link
                    href="/about/our-journey"
                    onClick={() => setAboutOpen(false)}
                    className="block rounded-[4px] px-3.5 py-2.5 text-sm font-medium text-[#0F2C4F] transition-colors hover:bg-[#F7FAFC]"
                  >
                    <div>Our Journey (2012–2026)</div>
                    <div className="text-[11px] font-normal text-[#718096]">Seed to Beyond milestone story</div>
                  </Link>
                  <Link
                    href="/about/teams"
                    onClick={() => setAboutOpen(false)}
                    className="block rounded-[4px] px-3.5 py-2.5 text-sm font-medium text-[#0F2C4F] transition-colors hover:bg-[#F7FAFC]"
                  >
                    <div>Our Teams</div>
                    <div className="text-[11px] font-normal text-[#718096]">Leadership, engineering & client care</div>
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Projects Dropdown + Direct Route */}
          <div
            className="relative"
            onMouseEnter={() => setProjectsOpen(true)}
            onMouseLeave={() => setProjectsOpen(false)}
          >
            <Link
              href="/projects"
              onClick={() => setProjectsOpen(false)}
              className={cn(
                "relative inline-flex items-center gap-1 py-2 text-[14px] tracking-[0.01em] transition-colors",
                isActive("/projects")
                  ? "font-semibold text-[#0F2C4F]"
                  : "font-medium text-[#4A5568] hover:text-[#0F2C4F]"
              )}
            >
              Projects
              <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", projectsOpen && "rotate-180")} />
              {isActive("/projects") && (
                <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B8923D]" aria-hidden="true" />
              )}
            </Link>
            {projectsOpen && (
              <div className="absolute left-0 top-full w-60 pt-2">
                <div className="rounded-[4px] border border-[#E2E8F0] bg-white p-1.5 shadow-[0_12px_32px_rgba(15,44,79,0.10)]">
                  <Link
                    href="/projects?stage=CURRENT"
                    onClick={() => setProjectsOpen(false)}
                    className="flex items-center justify-between rounded-[4px] px-3.5 py-2.5 text-sm font-medium text-[#0F2C4F] hover:bg-[#F7FAFC]"
                  >
                    <span>Current Projects</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#B8923D]" />
                  </Link>
                  <Link
                    href="/projects?stage=UPCOMING"
                    onClick={() => setProjectsOpen(false)}
                    className="flex items-center justify-between rounded-[4px] px-3.5 py-2.5 text-sm font-medium text-[#0F2C4F] hover:bg-[#F7FAFC]"
                  >
                    <span>Upcoming Launches</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#718096]" />
                  </Link>
                  <Link
                    href="/projects?stage=COMPLETED"
                    onClick={() => setProjectsOpen(false)}
                    className="flex items-center justify-between rounded-[4px] px-3.5 py-2.5 text-sm font-medium text-[#0F2C4F] hover:bg-[#F7FAFC]"
                  >
                    <span>Completed Handovers</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#718096]" />
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/legal-approvals"
            className={cn(
              "relative py-2 text-[14px] tracking-[0.01em] transition-colors",
              isActive("/legal-approvals")
                ? "font-semibold text-[#0F2C4F]"
                : "font-medium text-[#4A5568] hover:text-[#0F2C4F]"
            )}
          >
            Legal & Approvals
            {isActive("/legal-approvals") && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B8923D]" aria-hidden="true" />
            )}
          </Link>

          <Link
            href="/media"
            className={cn(
              "relative py-2 text-[14px] tracking-[0.01em] transition-colors",
              isActive("/media")
                ? "font-semibold text-[#0F2C4F]"
                : "font-medium text-[#4A5568] hover:text-[#0F2C4F]"
            )}
          >
            Media
            {isActive("/media") && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B8923D]" aria-hidden="true" />
            )}
          </Link>

          <Link
            href="/contact"
            className={cn(
              "relative py-2 text-[14px] tracking-[0.01em] transition-colors",
              isActive("/contact")
                ? "font-semibold text-[#0F2C4F]"
                : "font-medium text-[#4A5568] hover:text-[#0F2C4F]"
            )}
          >
            Contact
            {isActive("/contact") && (
              <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#B8923D]" aria-hidden="true" />
            )}
          </Link>
        </nav>

        {/* Right Actions: Phone + Book Site Visit CTA + Mobile Menu Toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <a
            href={`tel:+91${phone.replace(/\D/g, "")}`}
            className="hidden items-center gap-2 text-sm font-semibold tabular-nums text-[#0F2C4F] transition-colors hover:text-[#B8923D] xl:inline-flex"
          >
            <PhoneCall className="h-4 w-4 text-[#B8923D]" />
            {phone}
          </a>

          <button
            type="button"
            onClick={() => openLeadModal({ mode: "BOOK_SITE_VISIT" })}
            className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-[4px] bg-[#0F2C4F] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0A1E37] sm:min-h-[44px] sm:gap-2 sm:bg-[#B8923D] sm:px-5 sm:text-sm sm:text-[#0F2C4F] sm:hover:bg-[#C6A04B]"
          >
            <CalendarCheck2 className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
            <span className="sm:hidden">Site Visit</span>
            <span className="hidden sm:inline">Book Site Visit</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-[4px] border border-[#E2E8F0] text-[#0F2C4F] transition-colors hover:bg-[#F7FAFC] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E2E8F0] bg-white px-4 py-4 shadow-lg lg:hidden">
          <nav className="flex flex-col divide-y divide-[#F1F5F9]" aria-label="Mobile navigation">
            {[
              { href: "/", label: "Home" },
              { href: "/projects", label: "Projects (Current · Upcoming · Completed)" },
              { href: "/about", label: "About Us" },
              { href: "/about/our-journey", label: "Our Journey (2012–2026)" },
              { href: "/about/teams", label: "Our Teams" },
              { href: "/legal-approvals", label: "Legal & Approvals Register" },
              { href: "/media", label: "Media Gallery & Stories" },
              { href: "/contact", label: "Contact Head Office" },
              { href: "/channel-partners", label: "Channel Partners" },
              { href: "/careers", label: "Careers" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex min-h-[46px] items-center justify-between px-2 text-sm transition-colors",
                  isActive(item.href)
                    ? "font-semibold text-[#0F2C4F]"
                    : "font-medium text-[#2D3748] hover:text-[#0F2C4F]"
                )}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#B8923D]" />
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
