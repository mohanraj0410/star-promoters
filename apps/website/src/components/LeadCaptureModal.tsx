"use client";

import React, { useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, MapPin, MessageCircle, PhoneCall } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { apiRequest } from "@star-promoters/api-client";
import { Button, DialogModal, Input, Label, Select, Textarea, useToast } from "@star-promoters/ui";
import { buildWhatsAppLink } from "@star-promoters/utils";
import { captureUtmFromWindow, trackWebsiteEvent } from "../hooks/useLeadTracking";
import type { PublicProjectSummary } from "../lib/types";

export type LeadModalMode =
  | "BOOK_SITE_VISIT"
  | "REQUEST_CALLBACK"
  | "GENERAL_ENQUIRY"
  | "NOTIFY_LAUNCH"
  | "NOTIFY_AREA";

const leadFormSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name"),
  mobile: z
    .string()
    .trim()
    .refine((v) => v.replace(/\D/g, "").length >= 8, "Enter a valid mobile number"),
  email: z.string().trim().email("Enter a valid email").optional().or(z.literal("")),
  projectId: z.string().optional(),
  visitDate: z.string().optional(),
  visitSlot: z.string().optional(),
  pickupNeeded: z.boolean().optional(),
  preferredLocation: z.string().optional(),
  budgetBand: z.string().optional(),
  nri: z.boolean().optional(),
  message: z.string().max(1000).optional(),
  consentAccepted: z.literal(true, {
    errorMap: () => ({ message: "Please accept the privacy notice to submit" }),
  }),
});

type LeadFormValues = z.infer<typeof leadFormSchema>;

export function LeadCaptureModal({
  open,
  onClose,
  mode,
  defaultProjectId,
  defaultProjectName,
  defaultProjectSlug,
  defaultPlotId,
  defaultPlotNo,
  defaultArea,
  projects,
  visitSlots,
  whatsappNumber,
}: {
  open: boolean;
  onClose: () => void;
  mode: LeadModalMode;
  defaultProjectId?: string;
  defaultProjectName?: string;
  defaultProjectSlug?: string;
  defaultPlotId?: string;
  defaultPlotNo?: string;
  defaultArea?: string;
  projects: PublicProjectSummary[];
  visitSlots: string[];
  whatsappNumber: string;
}) {
  const { notify } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [submittedState, setSubmittedState] = useState<{
    message: string;
    whatsappHref: string;
  } | null>(null);
  const [idempotencyKey] = useState(() => `lead-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);

  // Next 14 dates in YYYY-MM-DD (IST-safe)
  const dateOptions = useMemo(() => {
    const out: string[] = [];
    const base = new Date();
    for (let i = 0; i < 14; i++) {
      const d = new Date(base.getTime() + i * 86400000);
      out.push(d.toISOString().slice(0, 10));
    }
    return out;
  }, []);

  const currentProjects = useMemo(
    () => projects.filter((p) => p.stage === "CURRENT"),
    [projects]
  );

  const form = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues: {
      name: "",
      mobile: "",
      email: "",
      projectId: defaultProjectId || currentProjects[0]?.id || "",
      visitDate: dateOptions[1] || dateOptions[0],
      visitSlot: visitSlots[0] || "10:00 AM",
      pickupNeeded: false,
      preferredLocation: defaultArea || "Pappampatti",
      budgetBand: "₹10–20 lakh",
      nri: false,
      message: defaultPlotNo ? `Enquiring regarding Plot ${defaultPlotNo}` : "",
      consentAccepted: true,
    },
  });

  const modalTitleMap: Record<LeadModalMode, string> = {
    BOOK_SITE_VISIT: "Book a Guided Site Visit",
    REQUEST_CALLBACK: "Request a Same-Day Call Back",
    GENERAL_ENQUIRY: "Send an Enquiry",
    NOTIFY_LAUNCH: "Notify Me at Launch",
    NOTIFY_AREA: "Get Launch Alert for This Area",
  };

  const handleClose = () => {
    setSubmittedState(null);
    onClose();
  };

  const onSubmit = async (values: LeadFormValues) => {
    setSubmitting(true);
    try {
      const utm = captureUtmFromWindow();
      const selectedProj = projects.find((p) => p.id === values.projectId);
      const res = await apiRequest<{
        confirmation: { status: string; message: string };
      }>("/api/leads", {
        method: "POST",
        body: JSON.stringify({
          formType: mode,
          projectId: mode === "NOTIFY_AREA" ? null : values.projectId || defaultProjectId || null,
          plotId: defaultPlotId || null,
          name: values.name,
          mobile: values.mobile,
          email: values.email || "",
          nri: Boolean(values.nri),
          visitDate: mode === "BOOK_SITE_VISIT" ? values.visitDate : null,
          visitSlot: mode === "BOOK_SITE_VISIT" ? values.visitSlot : null,
          pickupNeeded: mode === "BOOK_SITE_VISIT" ? Boolean(values.pickupNeeded) : false,
          preferredLocation: values.preferredLocation || selectedProj?.area || defaultArea,
          budgetBand: values.budgetBand,
          message: values.message,
          utmSource: utm.utmSource,
          utmMedium: utm.utmMedium,
          utmCampaign: utm.utmCampaign,
          pageUrl: utm.pageUrl,
          idempotencyKey,
          consentAccepted: true,
        }),
      });

      if (mode === "BOOK_SITE_VISIT") trackWebsiteEvent("site_visit_booked", { projectId: values.projectId });
      if (mode === "REQUEST_CALLBACK") trackWebsiteEvent("callback_requested", { projectId: values.projectId });
      if (mode === "NOTIFY_LAUNCH" || mode === "NOTIFY_AREA") trackWebsiteEvent("notify_me", { area: values.preferredLocation });

      const projName = selectedProj?.name || defaultProjectName || "Star Promoters";
      const slugTag = selectedProj?.slug || defaultProjectSlug || "home";
      const whatsappHref = buildWhatsAppLink(
        whatsappNumber,
        `Hi, I am interested in ${projName} (web-${slugTag}). My name is ${values.name}.`
      );

      setSubmittedState({
        message: res.confirmation?.message || "Your request is saved. Our Star Promoters team will contact you shortly.",
        whatsappHref,
      });
      notify({ title: "Request submitted", description: res.confirmation?.message, variant: "success" });
    } catch (err) {
      notify({
        title: "Could not submit request",
        description: err instanceof Error ? err.message : "Please retry or call 75027 51555",
        variant: "error",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DialogModal
      open={open}
      onClose={handleClose}
      title={modalTitleMap[mode]}
      description={
        defaultProjectName
          ? `${defaultProjectName}${defaultPlotNo ? ` · Plot ${defaultPlotNo}` : ""}`
          : "Speak directly with Star Promoters Coimbatore — clear title, zero hidden charges."
      }
    >
      {submittedState ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#2F855A]/15 text-[#2F855A]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h3 className="text-lg font-bold text-[#0F2C4F]">Confirmed & Saved</h3>
          <p className="text-sm text-[#4A5568]">{submittedState.message}</p>
          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7FAFC] p-4 text-left text-xs text-[#2D3748]">
            <p className="font-semibold text-[#0F2C4F]">Direct Support Desk:</p>
            <p className="mt-1 flex items-center gap-2">
              <PhoneCall className="h-3.5 w-3.5 text-[#0F2C4F]" />
              Sales Helpline: 75027 51555 (Mon–Sat 9:30 AM – 6:30 PM)
            </p>
            <p className="mt-1 flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#0F2C4F]" />
              Pothanur, Chettipalayam Road, Coimbatore
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <a
              href={submittedState.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#2F855A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#276749]"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
            <Button variant="outline" onClick={handleClose}>
              Done
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="lead-name">Full Name *</Label>
              <Input id="lead-name" placeholder="e.g. Murugan S" {...form.register("name")} />
              {form.formState.errors.name && (
                <p className="mt-1 text-xs text-[#C53030]">{form.formState.errors.name.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="lead-mobile">Mobile Number *</Label>
              <Input id="lead-mobile" type="tel" placeholder="+91 98422 XXXXX" {...form.register("mobile")} />
              {form.formState.errors.mobile && (
                <p className="mt-1 text-xs text-[#C53030]">{form.formState.errors.mobile.message}</p>
              )}
            </div>
          </div>

          {mode !== "REQUEST_CALLBACK" && (
            <div>
              <Label htmlFor="lead-email">Email (Optional)</Label>
              <Input id="lead-email" type="email" placeholder="you@example.com" {...form.register("email")} />
            </div>
          )}

          {mode === "BOOK_SITE_VISIT" && (
            <>
              <div>
                <Label htmlFor="lead-project">Project *</Label>
                <Select id="lead-project" {...form.register("projectId")}>
                  {currentProjects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {p.area}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <Label htmlFor="lead-date">Preferred Date *</Label>
                  <Select id="lead-date" {...form.register("visitDate")}>
                    {dateOptions.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="lead-slot">Preferred Time Slot *</Label>
                  <Select id="lead-slot" {...form.register("visitSlot")}>
                    {visitSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#2D3748]">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-[#CBD5E0] text-[#0F2C4F]"
                  {...form.register("pickupNeeded")}
                />
                Request Coimbatore pickup arrangement for site visit
              </label>
            </>
          )}

          {mode === "NOTIFY_AREA" && (
            <div>
              <Label htmlFor="lead-area">Preferred Corridor</Label>
              <Select id="lead-area" {...form.register("preferredLocation")}>
                {["Pappampatti", "Chettipalayam", "Kinathukadavu", "Pollachi", "Othakalmandapam", "Solavampalayam"].map(
                  (area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  )
                )}
              </Select>
            </div>
          )}

          {(mode === "GENERAL_ENQUIRY" || mode === "NOTIFY_LAUNCH") && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="lead-budget">Budget Band</Label>
                <Select id="lead-budget" {...form.register("budgetBand")}>
                  {["Below ₹6 lakh", "₹6–10 lakh", "₹10–20 lakh", "₹20–35 lakh", "Above ₹35 lakh"].map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex items-end pb-2">
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#2D3748]">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-[#CBD5E0] text-[#0F2C4F]"
                    {...form.register("nri")}
                  />
                  I am an NRI buyer
                </label>
              </div>
            </div>
          )}

          {mode !== "REQUEST_CALLBACK" && (
            <div>
              <Label htmlFor="lead-message">Notes or Preferred Plot Size (Optional)</Label>
              <Textarea
                id="lead-message"
                placeholder="Tell us what plot size, facing, or home configuration you are looking for..."
                {...form.register("message")}
              />
            </div>
          )}

          <div className="rounded-[8px] border border-[#E2E8F0] bg-[#F7FAFC] p-3 text-xs text-[#4A5568]">
            <label className="flex cursor-pointer items-start gap-2.5">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E0] text-[#0F2C4F]"
                {...form.register("consentAccepted")}
              />
              <span>
                <strong>Privacy Notice (DPDP Act 2023):</strong> We collect your name and mobile number solely to share verified project documents, confirm your site visit, and answer your enquiry.
              </span>
            </label>
            {form.formState.errors.consentAccepted && (
              <p className="mt-1 text-xs text-[#C53030]">{form.formState.errors.consentAccepted.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-1">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" loading={submitting}>
              {mode === "BOOK_SITE_VISIT"
                ? "Confirm Site Visit"
                : mode === "REQUEST_CALLBACK"
                ? "Request Call Back"
                : mode === "NOTIFY_LAUNCH" || mode === "NOTIFY_AREA"
                ? "Notify Me at Launch"
                : "Submit Enquiry"}
            </Button>
          </div>
        </form>
      )}
    </DialogModal>
  );
}
