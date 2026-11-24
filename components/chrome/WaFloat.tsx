"use client";

import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

// Floating WhatsApp button from the approved previews (.wa): fixed
// bottom-right circle, desktop only — hidden under 1024px where the
// mobile action bar already exposes WhatsApp. Opens wa.me with the
// page-based prefilled message (lib/whatsapp.ts).
export function WaFloat() {
  const pathname = usePathname();
  return (
    <a
      className="wa"
      href={whatsappLink(pathname)}
      target="_blank"
      rel="noopener"
      aria-label="Chat on WhatsApp"
      onClick={() =>
        trackEvent("whatsapp_click", { placement: "whatsapp_float" })
      }
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.1.3.7 1.1 1.4 1.8.9.8 1.7 1.1 2 1.2.2.1.4.1.5-.1l.8-.9c.2-.2.3-.2.6-.1l2 .9c.3.1.4.2.5.3.1.2.1.8-.1 1.4Z" />
      </svg>
    </a>
  );
}
