// WhatsApp link helpers. The clinic's number lives only in site-config.ts.
// bookingWhatsappUrl builds the booking form's message; the
// page-based helper below serves the action bar and quick links.
import { siteConfig } from "./site-config";
import { pageContext } from "./booking-context";
import type { NormalizedBooking } from "./booking";

/** Raw wa.me link with a prefilled, URL-encoded message. */
export function whatsappUrl(message: string): string {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(
    message,
  )}`;
}

/* ---------- booking form message ---------- */

/** Free text: one line, no WhatsApp markup chars, max 200 chars. */
function freeText(s: string): string {
  return s
    .replace(/[\r\n]+/g, " ")
    .replace(/[*_~`]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);
}

const MESSAGE_CAP = 1500;

/**
 * The wa.me URL the booking form opens. Field order and labels follow the
 * agreed message format; empty optional fields are left out and the consent box is
 * replaced by the agreement line (parent/guardian variant for a child).
 */
export function bookingWhatsappUrl(v: NormalizedBooking): string {
  const fields = [
    ["Doctor", v.doctor],
    ["Visit type", v.mode],
    [
      v.toConfirm ? "Preferred day (to be confirmed)" : "Preferred day",
      v.dayLabel,
    ],
    [
      v.toConfirm ? "Preferred time (to be confirmed)" : "Preferred time",
      v.time,
    ],
    ["Name", freeText(v.name)],
    ["Mobile", v.phoneDisplay],
    ["Visit for", v.forLabel],
    ...(v.isChild ? [["Parent or guardian", freeText(v.guardian)]] : []),
    ["Visited before", v.before],
    ...(v.note ? [["Note", freeText(v.note)]] : []),
  ] as const;

  const agree = v.isChild
    ? "I am the parent or guardian and I agree to be contacted about this appointment."
    : "I agree to be contacted about this appointment.";

  const message = [
    `Hello ${siteConfig.name}, I would like to request an appointment.`,
    fields.map(([k, val]) => `*${k}:* ${val}`).join("\n"),
    `${agree}\nSent from ${siteConfig.domain}`,
  ]
    .join("\n\n")
    .slice(0, MESSAGE_CAP);

  return whatsappUrl(message);
}

/**
 * The link the mobile action bar / quick WhatsApp buttons open.
 * The message says hello and, when the current page has a doctor context,
 * names the doctor - never a condition or personal data.
 */
export function whatsappLink(pathname?: string): string {
  const ctx = pathname ? pageContext(pathname) : {};
  const lines = [
    "Hello Hoping Horizons Clinic, I would like to request an appointment.",
  ];
  if (ctx.doctor) {
    lines.push("", `*For:* ${ctx.doctor} (${ctx.hub})`);
  }
  return whatsappUrl(lines.join("\n"));
}
