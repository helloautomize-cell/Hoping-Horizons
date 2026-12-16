"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="16" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17M8 15h2.5M13.5 15H16" />
    </svg>
  );
}

function WhatsAppBrandIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.134.372-.342.521-.521.149-.174.198-.298.297-.497.1-.199.05-.372-.05-.521-.099-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.172-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
  );
}

/** Desktop floating booking + WhatsApp pair. The mobile action bar covers
    the same actions under 1024px. */
export function WaFloat() {
  const pathname = usePathname();
  return (
    <nav className="dqa" aria-label="Quick actions">
      <div className="dqa-item">
        <span className="dqa-tip" id="dqa-tip-book" role="tooltip">Book a visit</span>
        <Link href="/book/" className="dqa-btn dqa-book" aria-label="Book a visit" aria-describedby="dqa-tip-book">
          <CalendarIcon />
        </Link>
      </div>
      <div className="dqa-item">
        <span className="dqa-tip" id="dqa-tip-wa" role="tooltip">Chat on WhatsApp</span>
        <a
          className="dqa-btn dqa-wa"
          href={whatsappLink(pathname)}
          target="_blank"
          rel="noopener"
          aria-label="Chat on WhatsApp"
          aria-describedby="dqa-tip-wa"
          onClick={() =>
            trackEvent("whatsapp_click", { placement: "whatsapp_float" })
          }
        >
          <WhatsAppBrandIcon />
        </a>
      </div>
    </nav>
  );
}
