"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, CalendarCheck2, MessageCircle, PhoneCall } from "lucide-react";
import { buildWhatsAppLink } from "@star-promoters/utils";
import { trackWebsiteEvent } from "../hooks/useLeadTracking";
import { useLeadModal } from "./Providers";

export function HeroCtaButtons() {
  const { openLeadModal } = useLeadModal();
  return (
    <div className="flex flex-wrap items-center gap-3.5 pt-2">
      <Link
        href="/projects?stage=CURRENT"
        className="inline-flex min-h-[50px] items-center gap-2.5 rounded-[4px] bg-[#B8923D] px-7 py-3 text-sm font-semibold text-[#0F2C4F] transition-colors hover:bg-[#C6A04B] sm:text-[15px]"
      >
        <span>View Available Plots</span>
        <ArrowRight className="h-4 w-4" />
      </Link>
      <button
        type="button"
        onClick={() => openLeadModal({ mode: "BOOK_SITE_VISIT" })}
        className="inline-flex min-h-[50px] items-center gap-2.5 rounded-[4px] border border-white/40 bg-white/5 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:border-white hover:bg-white/15 sm:text-[15px]"
      >
        <CalendarCheck2 className="h-4 w-4 text-[#B8923D]" />
        <span>Book Site Visit</span>
      </button>
    </div>
  );
}

export function FinalCtaButtons({
  phone,
  whatsappNumber,
}: {
  phone: string;
  whatsappNumber: string;
}) {
  const { openLeadModal } = useLeadModal();
  const waHref = buildWhatsAppLink(
    whatsappNumber,
    "Hi, I am interested in Star Promoters plots in Coimbatore (web-home)"
  );

  return (
    <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
      <button
        type="button"
        onClick={() => openLeadModal({ mode: "BOOK_SITE_VISIT" })}
        className="inline-flex min-h-[50px] items-center gap-2 rounded-[4px] bg-[#B8923D] px-7 py-3 text-sm font-semibold text-[#0F2C4F] transition-colors hover:bg-[#C6A04B]"
      >
        <CalendarCheck2 className="h-4 w-4" />
        <span>Book Site Visit</span>
      </button>
      <a
        href={`tel:+91${phone.replace(/\D/g, "")}`}
        onClick={() => trackWebsiteEvent("click_call", { page: "/" })}
        className="inline-flex min-h-[50px] items-center gap-2 rounded-[4px] border border-white/35 bg-white/5 px-6 py-3 text-sm font-semibold tabular-nums text-white transition-colors hover:border-white hover:bg-white/15"
      >
        <PhoneCall className="h-4 w-4 text-[#B8923D]" />
        <span>Call {phone}</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWebsiteEvent("click_whatsapp", { page: "/", tag: "web-home" })}
        className="inline-flex min-h-[50px] items-center gap-2 rounded-[4px] bg-[#2F855A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#276749]"
      >
        <MessageCircle className="h-4 w-4" />
        <span>WhatsApp Us</span>
      </a>
    </div>
  );
}
