"use client";

import React, { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarCheck2, CheckCircle2, MessageSquare } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiRequest } from "@star-promoters/api-client";
import { Button, Input, Label, Select, Textarea, useToast } from "@star-promoters/ui";
import { captureUtmFromWindow, trackWebsiteEvent } from "../../hooks/useLeadTracking";
import type { PublicProjectSummary } from "../../lib/types";

const visitSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  mobile: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 8, "Enter a valid mobile number"),
  projectId: z.string().min(1, "Select a project"),
  visitDate: z.string().min(1),
  visitSlot: z.string().min(1),
  pickupNeeded: z.boolean().optional(),
  consentAccepted: z.literal(true, { errorMap: () => ({ message: "Accept the privacy notice" }) }),
});

const enquirySchema = z.object({
  name: z.string().trim().min(2, "Enter your full name"),
  mobile: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 8, "Enter a valid mobile number"),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  nri: z.boolean().optional(),
  message: z.string().trim().min(3, "Enter a short message or question"),
  consentAccepted: z.literal(true, { errorMap: () => ({ message: "Accept the privacy notice" }) }),
});

export function ContactFormsClient({
  currentProjects,
  visitSlots,
}: {
  currentProjects: PublicProjectSummary[];
  visitSlots: string[];
}) {
  const { notify } = useToast();
  const [visitSuccess, setVisitSuccess] = useState(false);
  const [enquirySuccess, setEnquirySuccess] = useState(false);
  const [visitSubmitting, setVisitSubmitting] = useState(false);
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);

  const dateOptions = Array.from({ length: 14 }, (_, i) =>
    new Date(Date.now() + i * 86400000).toISOString().slice(0, 10)
  );

  const visitForm = useForm<z.infer<typeof visitSchema>>({
    resolver: zodResolver(visitSchema),
    defaultValues: {
      name: "",
      mobile: "",
      projectId: currentProjects[0]?.id || "",
      visitDate: dateOptions[1] || dateOptions[0],
      visitSlot: visitSlots[0] || "10:00 AM",
      pickupNeeded: false,
      consentAccepted: true,
    },
  });

  const enquiryForm = useForm<z.infer<typeof enquirySchema>>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      mobile: "",
      email: "",
      nri: false,
      message: "",
      consentAccepted: true,
    },
  });

  const submitVisit = async (values: z.infer<typeof visitSchema>) => {
    setVisitSubmitting(true);
    try {
      const utm = captureUtmFromWindow();
      await apiRequest("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          formType: "BOOK_SITE_VISIT",
          ...values,
          ...utm,
          consentAccepted: true,
        }),
      });
      trackWebsiteEvent("site_visit_booked", { projectId: values.projectId });
      setVisitSuccess(true);
      notify({
        title: "Site visit scheduled",
        description: "Confirmation sent via WhatsApp.",
        variant: "success",
      });
    } catch (err) {
      notify({
        title: "Could not book visit",
        description: err instanceof Error ? err.message : "Try again",
        variant: "error",
      });
    } finally {
      setVisitSubmitting(false);
    }
  };

  const submitEnquiry = async (values: z.infer<typeof enquirySchema>) => {
    setEnquirySubmitting(true);
    try {
      const utm = captureUtmFromWindow();
      await apiRequest("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          formType: "GENERAL_ENQUIRY",
          ...values,
          ...utm,
          consentAccepted: true,
        }),
      });
      setEnquirySuccess(true);
      notify({
        title: "Enquiry received",
        description: "Our Coimbatore team will reach out shortly.",
        variant: "success",
      });
    } catch (err) {
      notify({
        title: "Submission failed",
        description: err instanceof Error ? err.message : "Try again",
        variant: "error",
      });
    } finally {
      setEnquirySubmitting(false);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Book Site Visit */}
      <div className="rounded-[6px] border border-[#CBD5E0] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-lg font-bold text-[#0F2C4F]">
          <CalendarCheck2 className="h-5 w-5 text-[#B8923D]" />
          <span>Book a Site Visit</span>
        </div>
        <p className="mt-1.5 text-sm text-[#4A5568]">
          Select a preferred date within the next 14 days and a guided visit time slot.
        </p>

        {visitSuccess ? (
          <div className="mt-6 rounded-[4px] border border-[#2F855A]/30 bg-[#E6F4EC] p-5 text-sm text-[#1E5B3A]">
            <p className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5" /> Site Visit Confirmed
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              We have sent the location pin and sales executive contact to your WhatsApp number.
            </p>
          </div>
        ) : (
          <form onSubmit={visitForm.handleSubmit(submitVisit)} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Full Name *</Label>
                <Input placeholder="Your name" {...visitForm.register("name")} />
                {visitForm.formState.errors.name && (
                  <p className="mt-1 text-xs text-[#C53030]">
                    {visitForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div>
                <Label>Mobile Number *</Label>
                <Input type="tel" placeholder="+91 98422 XXXXX" {...visitForm.register("mobile")} />
                {visitForm.formState.errors.mobile && (
                  <p className="mt-1 text-xs text-[#C53030]">
                    {visitForm.formState.errors.mobile.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <Label>Select Project *</Label>
              <Select {...visitForm.register("projectId")}>
                {currentProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — {p.area}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Preferred Date *</Label>
                <Select {...visitForm.register("visitDate")}>
                  {dateOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label>Time Slot *</Label>
                <Select {...visitForm.register("visitSlot")}>
                  {visitSlots.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-[#2D3748]">
              <input type="checkbox" {...visitForm.register("pickupNeeded")} />
              Request pickup from Coimbatore city
            </label>

            <label className="flex items-start gap-2 rounded-[4px] bg-[#F7FAFC] p-3 text-xs text-[#4A5568]">
              <input
                type="checkbox"
                className="mt-0.5"
                {...visitForm.register("consentAccepted")}
              />
              <span>
                Privacy notice: Used strictly to confirm your site visit and share the layout
                location pin.
              </span>
            </label>

            <Button type="submit" variant="gold" loading={visitSubmitting} className="w-full">
              Confirm Site Visit
            </Button>
          </form>
        )}
      </div>

      {/* General Enquiry */}
      <div className="rounded-[6px] border border-[#CBD5E0] bg-white p-6 sm:p-8">
        <div className="flex items-center gap-2.5 text-lg font-bold text-[#0F2C4F]">
          <MessageSquare className="h-5 w-5 text-[#B8923D]" />
          <span>General Enquiry</span>
        </div>
        <p className="mt-1.5 text-sm text-[#4A5568]">
          Ask about plot sizes, DTCP/RERA documentation, NRI purchases, or custom villa building.
        </p>

        {enquirySuccess ? (
          <div className="mt-6 rounded-[4px] border border-[#2F855A]/30 bg-[#E6F4EC] p-5 text-sm text-[#1E5B3A]">
            <p className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5" /> Enquiry Received
            </p>
            <p className="mt-1 text-xs leading-relaxed">
              Our Coimbatore desk will respond on your mobile/email shortly.
            </p>
          </div>
        ) : (
          <form onSubmit={enquiryForm.handleSubmit(submitEnquiry)} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Full Name *</Label>
                <Input placeholder="Your name" {...enquiryForm.register("name")} />
                {enquiryForm.formState.errors.name && (
                  <p className="mt-1 text-xs text-[#C53030]">
                    {enquiryForm.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div>
                <Label>Mobile Number *</Label>
                <Input type="tel" placeholder="+91 / +971..." {...enquiryForm.register("mobile")} />
                {enquiryForm.formState.errors.mobile && (
                  <p className="mt-1 text-xs text-[#C53030]">
                    {enquiryForm.formState.errors.mobile.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label>Email (Optional)</Label>
                <Input type="email" placeholder="you@example.com" {...enquiryForm.register("email")} />
              </div>
              <div className="flex items-end pb-2">
                <label className="flex items-center gap-2 text-sm text-[#2D3748]">
                  <input type="checkbox" {...enquiryForm.register("nri")} />
                  I am an NRI
                </label>
              </div>
            </div>

            <div>
              <Label>Message *</Label>
              <Textarea
                placeholder="Tell us your preferred corridor, plot size, or question..."
                {...enquiryForm.register("message")}
              />
              {enquiryForm.formState.errors.message && (
                <p className="mt-1 text-xs text-[#C53030]">
                  {enquiryForm.formState.errors.message.message}
                </p>
              )}
            </div>

            <label className="flex items-start gap-2 rounded-[4px] bg-[#F7FAFC] p-3 text-xs text-[#4A5568]">
              <input
                type="checkbox"
                className="mt-0.5"
                {...enquiryForm.register("consentAccepted")}
              />
              <span>
                Privacy notice: We use your details solely to reply to your Star Promoters enquiry.
              </span>
            </label>

            <Button type="submit" variant="primary" loading={enquirySubmitting} className="w-full">
              Send Enquiry
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
