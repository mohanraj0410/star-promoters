"use client";

import { useEffect } from "react";

export interface UtmTags {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  pageUrl?: string;
}

const UTM_STORAGE_KEY = "sp_utm_tags";
const CONSENT_STORAGE_KEY = "sp_tracking_consent";

export function captureUtmFromWindow(): UtmTags {
  if (typeof window === "undefined") return {};
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get("utm_source") || undefined;
  const utmMedium = params.get("utm_medium") || undefined;
  const utmCampaign = params.get("utm_campaign") || undefined;

  let stored: UtmTags = {};
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (raw) stored = JSON.parse(raw);
  } catch {
    stored = {};
  }

  const merged: UtmTags = {
    utmSource: utmSource || stored.utmSource,
    utmMedium: utmMedium || stored.utmMedium,
    utmCampaign: utmCampaign || stored.utmCampaign,
    pageUrl: window.location.href,
  };

  try {
    window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore storage quota errors
  }

  return merged;
}

export function getTrackingConsent(): "granted" | "declined" | null {
  if (typeof window === "undefined") return null;
  const val = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  return val === "granted" || val === "declined" ? val : null;
}

export function setTrackingConsent(val: "granted" | "declined") {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CONSENT_STORAGE_KEY, val);
}

export function trackWebsiteEvent(
  event:
    | "view_project"
    | "view_inventory"
    | "open_plot"
    | "start_reservation"
    | "reservation_paid"
    | "site_visit_booked"
    | "callback_requested"
    | "notify_me"
    | "emi_calculated"
    | "download_document"
    | "click_call"
    | "click_whatsapp"
    | "play_founder_video",
  params?: Record<string, unknown>
) {
  if (typeof window === "undefined") return;
  if (getTrackingConsent() !== "granted") return;

  const win = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  };
  if (typeof win.gtag === "function") {
    win.gtag("event", event, params || {});
  }
  if (typeof win.fbq === "function") {
    win.fbq("trackCustom", event, params || {});
  }
}

export function useUtmCapture() {
  useEffect(() => {
    captureUtmFromWindow();
  }, []);
}
