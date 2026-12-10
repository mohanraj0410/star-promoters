import React from "react";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, PhoneCall } from "lucide-react";
import { buildWhatsAppLink } from "@star-promoters/utils";
import { PageHero } from "../../components/PageHero";
import { ContactFormsClient } from "../../features/contact/ContactFormsClient";
import { fetchPublicProjects, fetchPublicSettings } from "../../services/public-api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Star Promoters",
  description:
    "Visit our Pothanur, Coimbatore office, book a guided site visit, or contact our team on 75027 51555.",
};

export default async function ContactPage() {
  const [settings, { projects }] = await Promise.all([
    fetchPublicSettings(),
    fetchPublicProjects({ stage: "CURRENT" }).catch(() => ({ projects: [] })),
  ]);

  const facts = settings.companyFacts;
  const waHref = buildWhatsAppLink(
    facts.whatsappNumber || "917502751555",
    "Hi, I am interested in Star Promoters plots in Coimbatore (web-contact)"
  );

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="Coimbatore Head Office"
        title="Talk to Star Promoters"
        subtitle="Schedule a private layout walkthrough, inspect original parent documents, or speak directly with our advisory desk."
        breadcrumbs={[{ label: "Contact" }]}
        imageUrl="/images/authentic/reason-06-after-sale-FKl83a4h.jpg"
      />

      <div className="container-editorial space-y-12 py-12 lg:py-16">
        {/* Hairline Unified Office Info Strip */}
        <div className="grid divide-y divide-[#E2E8F0] rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC] md:grid-cols-3 md:divide-x md:divide-y-0">
          <div className="p-6 sm:p-7">
            <MapPin className="h-5 w-5 text-[#B8923D]" />
            <h2 className="mt-3 text-base font-bold text-[#0F2C4F]">Head Office</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4A5568]">{facts.officeAddress}</p>
            <a
              href="https://maps.app.goo.gl/F2HL46VLpMYPzReG7"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2C4F] underline hover:text-[#B8923D]"
            >
              <span>Open Office in Google Maps</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="p-6 sm:p-7">
            <PhoneCall className="h-5 w-5 text-[#B8923D]" />
            <h2 className="mt-3 text-base font-bold text-[#0F2C4F]">Phone &amp; WhatsApp</h2>
            <p className="mt-1.5 text-sm text-[#4A5568]">
              Sales Desk:{" "}
              <a
                href={`tel:+91${(facts.phone || "7502751555").replace(/\D/g, "")}`}
                className="font-bold tabular-nums text-[#0F2C4F]"
              >
                +91 {facts.phone || "75027 51555"}
              </a>
            </p>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 rounded-[4px] bg-[#2F855A] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#276749]"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>

          <div className="p-6 sm:p-7">
            <Clock className="h-5 w-5 text-[#B8923D]" />
            <h2 className="mt-3 text-base font-bold text-[#0F2C4F]">Office Hours &amp; Email</h2>
            <p className="mt-1.5 text-sm text-[#4A5568]">{facts.officeHours}</p>
            <p className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-[#0F2C4F]">
              <Mail className="h-3.5 w-3.5 text-[#B8923D]" />
              <span>{facts.email || "admin@starpromoters.in"}</span>
            </p>
          </div>
        </div>

        <ContactFormsClient
          currentProjects={projects}
          visitSlots={facts.visitSlots || ["10:00 AM", "11:30 AM", "02:30 PM", "04:30 PM"]}
        />
      </div>
    </div>
  );
}
