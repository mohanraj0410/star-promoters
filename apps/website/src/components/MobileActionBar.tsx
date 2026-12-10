"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, PhoneCall } from "lucide-react";
import { buildWhatsAppLink } from "@star-promoters/utils";
import { trackWebsiteEvent } from "../hooks/useLeadTracking";

export function MobileActionBar({
  phone,
  whatsappNumber,
}: {
  phone: string;
  whatsappNumber: string;
}) {
  const pathname = usePathname();
  const slugMatch = pathname.match(/^\/projects\/([^/]+)/);
  const tagCode = slugMatch
    ? `web-${slugMatch[1]}`
    : pathname === "/contact"
      ? "web-contact"
      : "web-home";
  const prefill = slugMatch
    ? `Hi, I am interested in ${slugMatch[1].replace(/-/g, " ")} (${tagCode})`
    : `Hi, I am interested in Star Promoters plots (${tagCode})`;

  const whatsappUrl = buildWhatsAppLink(whatsappNumber, prefill);

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-2 border-t border-[#E2E8F0] bg-white shadow-[0_-6px_20px_rgba(15,44,79,0.12)] md:hidden"
      role="region"
      aria-label="Mobile quick contact bar"
    >
      <a
        href={`tel:+91${phone.replace(/\D/g, "")}`}
        onClick={() => trackWebsiteEvent("click_call", { page: pathname })}
        className="flex min-h-[54px] items-center justify-center gap-1.5 whitespace-nowrap border-r border-white/15 bg-[#0F2C4F] px-2.5 py-2 text-[13px] font-semibold tabular-nums text-white"
      >
        <PhoneCall className="h-3.5 w-3.5 shrink-0 text-[#B8923D]" />
        <span>Call {phone}</span>
      </a>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackWebsiteEvent("click_whatsapp", { page: pathname, tag: tagCode })}
        className="flex min-h-[54px] items-center justify-center gap-1.5 whitespace-nowrap bg-[#2F855A] px-2.5 py-2 text-[13px] font-semibold text-white"
      >
        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
        <span>WhatsApp Us</span>
      </a>
    </div>
  );
}
