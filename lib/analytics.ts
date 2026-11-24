"use client";

// Consent-gated analytics. Events fire only after the patient opts in to
// analytics in the cookie banner; the GA4 loader reads the same dataLayer.
// Never pass field values or personal data.
import { consent } from "./consent";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

export type BookingPlacement =
  "booking_form" | "contact_composer" | "action_bar" | "whatsapp_float";

export function trackEvent(
  name: "whatsapp_click" | "generate_lead",
  params: Record<string, string>,
): void {
  if (typeof window === "undefined" || !consent.get()?.analytics) return;
  if (typeof window.gtag === "function") {
    window.gtag("event", name, params);
  } else {
    (window.dataLayer ??= []).push({ event: name, ...params });
  }
}
