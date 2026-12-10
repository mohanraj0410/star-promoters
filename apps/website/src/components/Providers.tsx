"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ShieldCheck, X } from "lucide-react";
import { Button, ToastProvider } from "@star-promoters/ui";
import { getTrackingConsent, setTrackingConsent, useUtmCapture } from "../hooks/useLeadTracking";
import type { PublicProjectSummary, PublicSiteSettings } from "../lib/types";
import { LeadCaptureModal, type LeadModalMode } from "./LeadCaptureModal";

interface LeadModalRequest {
  mode: LeadModalMode;
  projectId?: string;
  projectName?: string;
  projectSlug?: string;
  plotId?: string;
  plotNo?: string;
  area?: string;
}

const LeadModalContext = createContext<{
  openLeadModal: (req: LeadModalRequest) => void;
}>({
  openLeadModal: () => undefined,
});

export function useLeadModal() {
  return useContext(LeadModalContext);
}

export function WebsiteProviders({
  children,
  settings,
  projects,
}: {
  children: React.ReactNode;
  settings: PublicSiteSettings;
  projects: PublicProjectSummary[];
}) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [modalReq, setModalReq] = useState<LeadModalRequest | null>(null);
  const [consentVisible, setConsentVisible] = useState(false);

  useUtmCapture();

  useEffect(() => {
    if (getTrackingConsent() === null) {
      setConsentVisible(true);
    }
  }, []);

  const handleConsent = (choice: "granted" | "declined") => {
    setTrackingConsent(choice);
    setConsentVisible(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <LeadModalContext.Provider value={{ openLeadModal: setModalReq }}>
          {children}

          {modalReq && (
            <LeadCaptureModal
              open={true}
              onClose={() => setModalReq(null)}
              mode={modalReq.mode}
              defaultProjectId={modalReq.projectId}
              defaultProjectName={modalReq.projectName}
              defaultProjectSlug={modalReq.projectSlug}
              defaultPlotId={modalReq.plotId}
              defaultPlotNo={modalReq.plotNo}
              defaultArea={modalReq.area}
              projects={projects}
              visitSlots={settings.companyFacts.visitSlots || ["10:00 AM", "11:30 AM", "02:30 PM", "04:30 PM"]}
              whatsappNumber={settings.companyFacts.whatsappNumber || "917502751555"}
            />
          )}

          {consentVisible && (
            <div
              role="region"
              aria-label="Privacy and analytics consent"
              className="fixed bottom-16 left-4 right-4 z-40 mx-auto max-w-3xl rounded-[8px] border border-[#CBD5E0] bg-white p-4 shadow-xl md:bottom-4"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-2.5 text-xs text-[#2D3748]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2C4F]" />
                  <span>
                    We use essential storage for plot booking sessions and optional analytics (GA4 / Meta Pixel) to improve our Coimbatore project pages.{" "}
                    <a href="/privacy" className="font-semibold text-[#0F2C4F] underline">
                      Privacy Policy
                    </a>
                    .
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleConsent("declined")}>
                    Essential Only
                  </Button>
                  <Button size="sm" variant="primary" onClick={() => handleConsent("granted")}>
                    Accept Analytics
                  </Button>
                  <button
                    type="button"
                    aria-label="Dismiss privacy banner"
                    onClick={() => handleConsent("declined")}
                    className="p-1 text-[#718096] hover:text-[#0F2C4F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </LeadModalContext.Provider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
