"use client";

// Loads GA4 only after the visitor allows analytics in the cookie banner.
// Ad signals stay denied (Consent Mode v2). Nothing loads before consent.
import { useEffect } from "react";
import { useConsent } from "@/lib/consent";

const GA_ID = "G-7T5Q5MN78Q";

export function GaLoader() {
  const c = useConsent();
  const allowed = c?.analytics === true;

  useEffect(() => {
    if (!allowed || typeof window === "undefined") return;
    if (document.getElementById("ga4")) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag =
      window.gtag ||
      function gtag() {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments as unknown as Record<string, unknown>);
      };
    window.gtag("consent", "default", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    const s = document.createElement("script");
    s.id = "ga4";
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    document.head.appendChild(s);
  }, [allowed]);

  return null;
}
