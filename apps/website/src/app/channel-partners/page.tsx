"use client";

import React, { useState } from "react";
import { CheckCircle2, Handshake, ShieldCheck } from "lucide-react";
import { apiRequest } from "@star-promoters/api-client";
import { Button, Input, Label, Select, useToast } from "@star-promoters/ui";
import { PageHero } from "../../components/PageHero";

export default function ChannelPartnersPage() {
  const { notify } = useToast();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [city, setCity] = useState("");
  const [roleType, setRoleType] = useState("Property Broker / Agent");
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || mobile.replace(/\D/g, "").length < 8 || !consent) {
      notify({ title: "Enter name, mobile, and accept consent", variant: "error" });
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
          city,
          message: `[CHANNEL_PARTNER_APPLICATION] Category: ${roleType}`,
          consentAccepted: true,
        }),
      });
      setDone(true);
      notify({ title: "Partner application received", variant: "success" });
    } catch (err) {
      notify({
        title: "Submission failed",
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
        eyebrow="30+ Sales Partners Across Tamil Nadu"
        title="Refer a Buyer. Get Paid on Time. Every Time."
        subtitle="Partner with Star Promoters across Pappampatti, Chettipalayam, Kinathukadavu, and Pollachi on clear-title DTCP & RERA approved layouts."
        breadcrumbs={[{ label: "Channel Partners" }]}
      />

      <div className="container-editorial space-y-14 py-14">
        {/* 4 Partner Guarantees */}
        <div className="grid divide-y divide-[#E2E8F0] rounded-[6px] border border-[#CBD5E0] bg-[#F7FAFC] md:grid-cols-4 md:divide-x md:divide-y-0">
          {[
            {
              title: "Predictable Commission",
              desc: "Clear payout terms shared upfront upon partner onboarding.",
            },
            {
              title: "Paid Within Stated Window",
              desc: "Structured payout schedule aligned to buyer booking & registration.",
            },
            {
              title: "Time-Stamped Tracking",
              desc: "Every buyer referral is logged with timestamp protection against your partner ID.",
            },
            {
              title: "Clean Documents",
              desc: "100% DTCP-approved clear titles so your buyer's bank loan & registration never stall.",
            },
          ].map((b) => (
            <div key={b.title} className="p-6">
              <ShieldCheck className="h-5 w-5 text-[#B8923D]" />
              <h2 className="mt-3 text-base font-bold text-[#0F2C4F]">{b.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4A5568]">{b.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <h2 className="text-2xl font-bold tracking-[-0.02em] text-[#0F2C4F]">
              How Our 5-Step Partner Process Works
            </h2>
            <ol className="divide-y divide-[#E2E8F0] rounded-[6px] border border-[#CBD5E0] bg-white text-sm text-[#2D3748]">
              {[
                "1. Register online using your mobile number.",
                "2. Complete quick verification with our Partner Desk (75027 51555).",
                "3. Receive your digital Partner Card directly on WhatsApp.",
                "4. Refer genuine property buyers for guided site visits.",
                "5. Track referral registration & receive scheduled commission.",
              ].map((s) => (
                <li key={s} className="flex items-center gap-3 p-4">
                  <Handshake className="h-4 w-4 shrink-0 text-[#B8923D]" />
                  <span className="font-medium">{s}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="rounded-[6px] border border-[#CBD5E0] bg-white p-6 sm:p-8 lg:col-span-6">
            <h2 className="text-xl font-bold text-[#0F2C4F]">Partner Registration</h2>
            {done ? (
              <div className="mt-6 rounded-[4px] border border-[#2F855A]/30 bg-[#E6F4EC] p-5 text-sm text-[#1E5B3A]">
                <p className="flex items-center gap-2 font-bold">
                  <CheckCircle2 className="h-5 w-5" /> Partner Application Submitted
                </p>
                <p className="mt-1 text-xs">
                  Our Coimbatore Partner Desk will contact you on {mobile}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <Label>Your Name *</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    required
                  />
                </div>
                <div>
                  <Label>Mobile Number *</Label>
                  <Input
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 98422 XXXXX"
                    required
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label>City / Area</Label>
                    <Input
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Coimbatore / Pollachi"
                    />
                  </div>
                  <div>
                    <Label>You Work As</Label>
                    <Select value={roleType} onChange={(e) => setRoleType(e.target.value)}>
                      <option>Property Broker / Agent</option>
                      <option>Financial Advisor / CA / Insurance Agent</option>
                      <option>Builder / Civil Contractor</option>
                      <option>Independent Referrer</option>
                    </Select>
                  </div>
                </div>
                <label className="flex items-start gap-2 rounded-[4px] bg-[#F7FAFC] p-3 text-xs text-[#4A5568]">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>
                    I consent to Star Promoters contacting me regarding channel partner onboarding.
                  </span>
                </label>
                <Button type="submit" variant="gold" loading={submitting} className="w-full">
                  Submit Partner Application
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
