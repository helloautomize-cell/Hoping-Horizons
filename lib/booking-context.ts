// Page -> booking context: which doctor a page belongs to, used for the
// page-based WhatsApp prefill and the booking form defaults.
import { siteConfig } from "./site-config";

export type BookingContext = {
  doctor?: string; // display name
  doctorKey?: "pallavi" | "anish";
  hub?: string; // "Psychiatry" | "Pulmonology"
};

const DOCTOR_BY_PREFIX: Record<string, "pallavi" | "anish"> = {
  psychiatry: "pallavi",
  pulmonology: "anish",
};

const HUB_LABEL: Record<string, string> = {
  psychiatry: "Psychiatry",
  pulmonology: "Pulmonology",
};

export function pageContext(pathname: string): BookingContext {
  const first = pathname.replace(/^\/+/, "").split("/")[0] ?? "";
  const key = DOCTOR_BY_PREFIX[first];
  if (!key) return {};
  return {
    doctor: siteConfig.doctors[key].name,
    doctorKey: key,
    hub: HUB_LABEL[first],
  };
}
