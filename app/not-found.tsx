import type { Metadata } from "next";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Accent } from "@/components/ui/Accent";
import { siteConfig } from "@/lib/site-config";
import { whatsappUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const LINKS = [
  {
    href: "/psychiatry/",
    label: "Psychiatry",
    desc: "mood, anxiety, sleep, child and teen care",
  },
  {
    href: "/pulmonology/",
    label: "Pulmonology",
    desc: "cough, breathlessness, asthma, COPD, sleep apnoea",
  },
  {
    href: "/where-to-start/",
    label: "Where to start",
    desc: "not sure which doctor to see",
  },
  {
    href: "/book/",
    label: "Book a visit",
    desc: "appointments on WhatsApp",
  },
  {
    href: "/contact/",
    label: "Contact and directions",
    desc: "address, hours and ways to reach us",
  },
];

export default function NotFound() {
  const { emergency, phone } = siteConfig;
  return (
    <div className="nf">
      <div className="w nf-inner">
        <Eyebrow>404</Eyebrow>
        <h1 className="h1">
          This page has <Accent>moved on.</Accent>
        </h1>
        <p className="lede">
          The page you were looking for is not here. It may have moved when our
          website was rebuilt.
        </p>
        <ul className="nf-list">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link href={l.href}>
                {l.label}
                <small>{l.desc}</small>
              </Link>
            </li>
          ))}
        </ul>
        <p className="nf-call">
          Or call or{" "}
          <a
            href={whatsappUrl(
              "Hello Hoping Horizons Clinic, I would like to request an appointment.",
            )}
            target="_blank"
            rel="noopener"
          >
            WhatsApp
          </a>{" "}
          <a href={`tel:${phone.e164}`}>{phone.display}</a>.
        </p>
        <p className="nf-em">
          Medical emergency? Call{" "}
          <a href={`tel:${emergency.general}`}>{emergency.general}</a> or{" "}
          <a href={`tel:${emergency.ambulance}`}>{emergency.ambulance}</a>.
          Mental health crisis? Call{" "}
          <a href={`tel:${emergency.teleManas}`}>
            Tele-MANAS {emergency.teleManas}
          </a>
          , free, 24x7.
        </p>
      </div>
    </div>
  );
}
