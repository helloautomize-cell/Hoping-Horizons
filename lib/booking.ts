// Booking form: shared pure logic for the browser submit handler and the
// no-JS /api/book route. Day windows, slots, phone normalisation and
// validation all derive from siteConfig.hours (via lib/hours) - never
// hard-coded. Dr. Pallavi works clinic hours (two sessions on weekdays).
// Dr. Anish is on appointment basis only: no fixed slots, the person gives a
// preferred day and time and the clinic confirms.
import { siteConfig } from "./site-config";
import { weekSessions, DAYS, DAY_NAMES, type Span } from "./hours";

/* ---------- raw values (as the form / FormData supplies them) ---------- */

export type BookingValues = {
  doctor: string;
  mode: string;
  day: string; // YYYY-MM-DD (IST)
  time: string; // slot label, "5:00 pm"
  prefDay: string; // free text, appointment-only doctors
  prefTime: string; // free text, appointment-only doctors
  name: string;
  phone: string;
  for: string;
  guardian: string;
  before: string;
  note: string;
  consent: boolean;
  website: string; // honeypot
};

const str = (v: unknown) => (typeof v === "string" ? v : "");

export function bookingValuesFromFormData(fd: FormData): BookingValues {
  return {
    doctor: str(fd.get("doctor")),
    mode: str(fd.get("mode")),
    day: str(fd.get("day")),
    time: str(fd.get("time")),
    prefDay: str(fd.get("prefDay")),
    prefTime: str(fd.get("prefTime")),
    name: str(fd.get("name")),
    phone: str(fd.get("phone")),
    for: str(fd.get("for")),
    guardian: str(fd.get("guardian")),
    before: str(fd.get("before")),
    note: str(fd.get("note")),
    consent: fd.get("consent") !== null,
    website: str(fd.get("website")),
  };
}

/* ---------- option sets (visible text = submitted value) ---------- */

export const DOCTOR_OPTIONS = [
  "Dr. Pallavi Rajhans",
  "Dr. Anish Kumar",
  "Both doctors",
  "Therapy with a psychologist",
  "Not sure yet",
] as const;

export const MODE_OPTIONS = ["In person", "Online follow-up"] as const;

export const FOR_OPTIONS = [
  "Myself",
  "My child (under 18)",
  "Someone else",
] as const;
export const FOR_CHILD = FOR_OPTIONS[1];

export const BEFORE_OPTIONS = ["No, first visit", "Yes, follow-up"] as const;

// The option label the clinic reads in the WhatsApp message.
export const DOCTOR_MESSAGE: Record<string, string> = {
  "Dr. Pallavi Rajhans": "Dr. Pallavi Rajhans (Psychiatry)",
  "Dr. Anish Kumar": "Dr. Anish Kumar (Pulmonology)",
  "Both doctors": "Both doctors (Mind and lungs)",
  "Therapy with a psychologist": "Therapy with a psychologist",
  "Not sure yet": "Not sure yet",
};

/** Doctors with no fixed hours: a preferred day and time, to be confirmed. */
export const APPOINTMENT_ONLY_DOCTORS: readonly string[] = [
  siteConfig.doctors.anish.name,
];
export const isAppointmentOnly = (doctor: string) =>
  APPOINTMENT_ONLY_DOCTORS.includes(doctor.trim());

/* ---------- days and slots ---------- */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export type BookingDay = {
  iso: string; // YYYY-MM-DD
  dow: number; // 0 = Monday
  closed: boolean;
  date: number;
  month: string;
};

/** Today's wall-clock date in IST as a plain Date (fields are IST). */
export function todayIST(now = new Date()): Date {
  return new Date(
    now.toLocaleString("en-US", { timeZone: siteConfig.timezone }),
  );
}

const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

/** The 7 candidate booking days, starting tomorrow IST. */
export function bookingDays(now = new Date()): BookingDay[] {
  const today = todayIST(now);
  const out: BookingDay[] = [];
  for (let i = 1; i <= 14 && out.length < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dow = (d.getDay() + 6) % 7;
    out.push({
      iso: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      dow,
      closed: !weekSessions[dow],
      date: d.getDate(),
      month: MONTHS[d.getMonth()],
    });
  }
  return out;
}

/** Decimal sessions for a weekday (0 = Monday), null when closed. */
export function dayHours(dow: number): Span[] | null {
  return weekSessions[dow];
}

/** 17 -> "5:00 pm" (slot label; always minutes, lowercase am/pm). */
export function slotLabel(h: number): string {
  const hh = Math.floor(h);
  const m = Math.round((h - hh) * 60);
  return `${hh % 12 || 12}:${m < 10 ? "0" : ""}${m} ${hh >= 12 ? "pm" : "am"}`;
}

/** All selectable slot labels inside a weekday's hours. */
export function slotsFor(dow: number): string[] {
  const h = weekSessions[dow];
  if (!h) return [];
  const out: string[] = [];
  // Half-hour starts inside each session (none in the lunch break).
  for (const s of h)
    for (let t = s[0]; t < s[1]; t += 0.5) out.push(slotLabel(t));
  return out;
}

/** Weekday index (0 = Monday) of a YYYY-MM-DD date, parsed as UTC. */
function dowOfIso(iso: string): number | null {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return null;
  return (d.getUTCDay() + 6) % 7;
}

/** "Friday, 20 November 2026" for the message. */
export function dayLabel(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function closedDayMessage(dayName: string): string {
  return `${siteConfig.name} does not consult on ${dayName}s. Please choose another day.`;
}

/* ---------- phone ---------- */

/** Digits only, +91 / 91 / 0 prefixes stripped -> 10 digits, else null. */
export function normalizePhone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 && d.startsWith("91")) d = d.slice(2);
  else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : null;
}

/** "9876543210" -> "+91 98765 43210". */
export function phoneDisplay(digits: string): string {
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
}

/* ---------- validation ---------- */

export type BookingError = {
  field: string; // anchor target in the form
  code: string; // stable code for the ?error= round-trip
  message: string;
};

export type NormalizedBooking = {
  doctor: string; // message label, e.g. "Dr. Pallavi Rajhans (Psychiatry)"
  mode: string;
  dayIso: string;
  dayLabel: string;
  time: string;
  name: string;
  phoneDigits: string;
  phoneDisplay: string;
  forLabel: string;
  isChild: boolean;
  guardian: string;
  before: string;
  note: string;
  toConfirm: boolean; // appointment-only doctor: day and time are preferences
};

export type BookingResult =
  | { ok: true; values: NormalizedBooking }
  | { ok: false; errors: BookingError[] };

const err = (field: string, code: string, message: string): BookingError => ({
  field,
  code,
  message,
});

export const BOOKING_FIELD_MESSAGES: Record<string, string> = {
  doctor: "Please choose who you would like to see.",
  mode: "Please choose a visit type.",
  day: "Please pick a day.",
  time: "Please pick a time.",
  prefDay: "Please tell us a preferred day.",
  name: "Please add your name.",
  phone: "Please add a 10-digit mobile number.",
  guardian: "Please add the parent or guardian's name.",
  consent: "Please tick the box so we can contact you about this appointment.",
};

export function validateBooking(v: BookingValues): BookingResult {
  const errors: BookingError[] = [];

  const doctor = v.doctor.trim();
  if (!(DOCTOR_OPTIONS as readonly string[]).includes(doctor)) {
    errors.push(err("doctor", "doctor", BOOKING_FIELD_MESSAGES.doctor));
  }

  const mode = v.mode.trim() || "In person";
  if (!(MODE_OPTIONS as readonly string[]).includes(mode)) {
    errors.push(err("mode", "mode", BOOKING_FIELD_MESSAGES.mode));
  }

  const apptOnly = isAppointmentOnly(doctor);
  const prefDay = v.prefDay.trim().replace(/\s+/g, " ").slice(0, 60);
  const prefTime = v.prefTime.trim().replace(/\s+/g, " ").slice(0, 60);
  if (apptOnly && !prefDay) {
    errors.push(err("prefDay", "prefDay", BOOKING_FIELD_MESSAGES.prefDay));
  }

  const day = apptOnly ? "" : v.day.trim();
  const days = bookingDays();
  const candidate = days.find((d) => d.iso === day);
  const dow = dowOfIso(day);
  if (apptOnly) {
    // No fixed day or slot to check.
  } else if (!day || dow === null) {
    errors.push(err("day", "day", BOOKING_FIELD_MESSAGES.day));
  } else if (!candidate) {
    // Outside the next-7-days window (past or too far ahead).
    errors.push(err("day", "day", "Please pick a day within the next week."));
  } else if (candidate.closed) {
    const dayName = DAY_NAMES[dow];
    errors.push(err("day", `day_closed:${dayName}`, closedDayMessage(dayName)));
  }

  const time = apptOnly ? "" : v.time.trim();
  if (apptOnly) {
    // Preferred time is optional.
  } else if (!time) {
    errors.push(err("time", "time", BOOKING_FIELD_MESSAGES.time));
  } else if (dow !== null && candidate && !candidate.closed) {
    if (!slotsFor(dow).includes(time)) {
      errors.push(
        err("time", "time", "Please pick a time inside clinic hours."),
      );
    }
  }

  const name = v.name.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) {
    errors.push(err("name", "name", BOOKING_FIELD_MESSAGES.name));
  }

  const phoneDigits = normalizePhone(v.phone);
  if (!phoneDigits) {
    errors.push(err("phone", "phone", BOOKING_FIELD_MESSAGES.phone));
  }

  const forLabel = v.for.trim() || FOR_OPTIONS[0];
  const isChild = forLabel === FOR_CHILD;

  const guardian = v.guardian.trim().replace(/\s+/g, " ");
  if (isChild && (guardian.length < 2 || guardian.length > 80)) {
    errors.push(err("guardian", "guardian", BOOKING_FIELD_MESSAGES.guardian));
  }

  const before = v.before.trim() || BEFORE_OPTIONS[0];

  const note = v.note.trim();

  if (!v.consent) {
    errors.push(err("consent", "consent", BOOKING_FIELD_MESSAGES.consent));
  }

  if (errors.length) return { ok: false, errors };

  return {
    ok: true,
    values: {
      doctor: DOCTOR_MESSAGE[doctor] ?? doctor,
      mode,
      dayIso: day,
      dayLabel: apptOnly ? prefDay : dayLabel(day),
      time: apptOnly ? prefTime || "Any time" : time,
      name,
      phoneDigits: phoneDigits!,
      phoneDisplay: phoneDisplay(phoneDigits!),
      forLabel,
      isChild,
      guardian,
      before,
      note,
      toConfirm: apptOnly,
    },
  };
}

/* ---------- ?error= round-trip (no-JS path) ---------- */

/** Codes -> messages for the summary rendered on /book/?error=... */
export function messagesForErrorParam(param: string): BookingError[] {
  return param
    .split(",")
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((code) => {
      if (code.startsWith("day_closed")) {
        const dayName = code.split(":")[1] ?? "Sunday";
        return err("day", code, closedDayMessage(dayName));
      }
      const field = code in BOOKING_FIELD_MESSAGES ? code : "day";
      return err(
        field,
        code,
        BOOKING_FIELD_MESSAGES[code] ?? BOOKING_FIELD_MESSAGES.day,
      );
    });
}

export { DAYS, DAY_NAMES };
