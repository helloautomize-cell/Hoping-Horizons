"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/lib/site-config";
import { whatsappLink } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

type Props = {
  bookHref?: string;
  fixed?: boolean; // fixed to the viewport under 1024px (site shell); static for demos
};

// Mobile action bar: Book a visit (amber), Call, WhatsApp, on a night
// bar. Shown under 1024px when fixed. WhatsApp opens wa.me with a
// page-based prefilled message (lib/whatsapp.ts).
export function ActionBar({ bookHref = "/book/", fixed = false }: Props) {
  const pathname = usePathname();
  const p = siteConfig.phone;
  return (
    <nav
      className={`mbar${fixed ? " mbar-fixed" : ""}`}
      aria-label="Quick actions"
    >
      <Link className="m1" href={bookHref}>
        Book a visit
      </Link>
      <a className="m2" href={`tel:${p.e164}`}>
        Call
      </a>
      <a
        className="m3"
        href={whatsappLink(pathname)}
        target="_blank"
        rel="noopener"
        onClick={() =>
          trackEvent("whatsapp_click", { placement: "action_bar" })
        }
      >
        WhatsApp
      </a>
    </nav>
  );
}
