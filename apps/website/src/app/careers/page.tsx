"use client";

import React, { useState } from "react";
import { Briefcase, CheckCircle2, MapPin, MessageCircle } from "lucide-react";
import { apiRequest } from "@star-promoters/api-client";
import { Badge, Button, Input, Label, Select, Textarea, useToast } from "@star-promoters/ui";
import { buildWhatsAppLink } from "@star-promoters/utils";
import { PageHero } from "../../components/PageHero";

const OPENINGS = [
  {
    title: "Business Development Manager",
    location: "Pothanur, Coimbatore",
    type: "Full-Time",
    summary:
      "Lead residential plot sales consultations, channel partner relationships, and guided buyer site visits across South Coimbatore.",
  },
  {
    title: "Telecaller",
    location: "Pothanur, Coimbatore",
    type: "Full-Time",
    summary:
      "Handle inbound website & WhatsApp buyer enquiries promptly, coordinate site visit schedules, and maintain transparent follow-ups.",
  },
  {
    title: "HR Executive",
    location: "Pothanur, Coimbatore",
    type: "Full-Time",
    summary:
      "Support recruitment, onboarding, and team operations as Star Promoters scales toward a 50–60 member organization.",
  },
];

export default function CareersPage() {
  const { notify } = useToast();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [role, setRole] = useState(OPENINGS[0].title);
  const [experience, setExperience] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || mobile.replace(/\D/g, "").length < 8) {
      notify({ title: "Enter valid name and mobile", variant: "error" });
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          formType: "GENERAL_ENQUIRY",
          name,
          mobile,
          message: `[CAREER_APPLICATION] Role: ${role} | Experience: ${experience}`,
          consentAccepted: true,
        }),
      });
      setDone(true);
      notify({ title: "Application saved", variant: "success" });
    } catch (err) {
      notify({
        title: "Failed",
        description: err instanceof Error ? err.message : "Retry",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white pb-20">
      <PageHero
        eyebrow="Coimbatore Head Office"
        title="Build Your Career at a Company That Has Already Lasted 14+ Years."
        subtitle="Join our Pothanur, Chettipalayam Road office as we build transparent, zero-litigation communities across South Coimbatore."
        breadcrumbs={[{ label: "Careers" }]}
      />

      <div className="container-editorial space-y-12 py-14">
        <div className="grid divide-y divide-[#E2E8F0] rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC] md:grid-cols-3 md:divide-x md:divide-y-0">
          {OPENINGS.map((job) => (
            <div key={job.title} className="flex flex-col p-7">
              <div className="flex items-center justify-between gap-2">
                <Briefcase className="h-5 w-5 text-[#B8923D]" />
                <Badge tone="navy-soft">{job.type}</Badge>
              </div>
              <h2 className="mt-4 text-lg font-bold text-[#0F2C4F]">{job.title}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-[#4A5568]">
                <MapPin className="h-3.5 w-3.5 text-[#B8923D]" />
                <span>{job.location}</span>
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-[#4A5568]">{job.summary}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-10 rounded-[6px] border border-[#CBD5E0] bg-white p-6 sm:p-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <h2 className="text-xl font-bold text-[#0F2C4F]">Apply Online or Walk In</h2>
            <p className="text-sm leading-relaxed text-[#4A5568]">
              Office Address: Pothanur, Chettipalayam Road, Coimbatore · Mon – Sat: 9:30 AM – 6:30
              PM.
            </p>
            <a
              href={buildWhatsAppLink(
                "917502751555",
                "Hi, I would like to share my resume for a career opening at Star Promoters (web-careers)"
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#2F855A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#276749]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send Resume on WhatsApp</span>
            </a>
          </div>

          <div className="lg:col-span-7">
            {done ? (
              <div className="rounded-[4px] border border-[#2F855A]/30 bg-[#E6F4EC] p-5 text-sm text-[#1E5B3A]">
                <p className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-5 w-5" /> Application Submitted
                </p>
                <p className="mt-1 text-xs">
                  Our HR team will contact {mobile} to schedule an interview.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>Full Name *</Label>
                    <Input value={name} onChange={(e) => setName(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Mobile Number *</Label>
                    <Input value={mobile} onChange={(e) => setMobile(e.target.value)} required />
                  </div>
                </div>
                <div>
                  <Label>Position Applied For</Label>
                  <Select value={role} onChange={(e) => setRole(e.target.value)}>
                    {OPENINGS.map((j) => (
                      <option key={j.title} value={j.title}>
                        {j.title}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>Brief Experience / Background</Label>
                  <Textarea
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="Years of experience, current city, notice period..."
                  />
                </div>
                <Button type="submit" variant="gold" loading={submitting}>
                  Submit Career Application
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
