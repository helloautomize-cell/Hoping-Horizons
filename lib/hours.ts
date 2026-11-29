// Clinic-hours helpers. All times are decimal hours in IST, Monday first.
// A day holds a list of sessions (weekdays have a lunch break), or null when
// closed. Every visible hours line, chart, status, slot and schema entry is
// derived from siteConfig.hours through this file, never typed by hand.
import { siteConfig, type DayHours } from "./site-config";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export type Span = readonly [number, number];

// weekHours[i] is Monday + i. null = closed (Sunday).
export const weekHours: DayHours[] = [
  siteConfig.hours.mon,
  siteConfig.hours.tue,
  siteConfig.hours.wed,
  siteConfig.hours.thu,
  siteConfig.hours.fri,
  siteConfig.hours.sat,
  siteConfig.hours.sun,
];

const dec = (s: string) => {
  const [hh, mm] = s.split(":").map(Number);
  return hh + mm / 60;
};

/** weekSessions[i]: the sessions of Monday + i as decimal spans, or null. */
export const weekSessions: (Span[] | null)[] = weekHours.map((d) =>
  d && d.length ? d.map((s) => [dec(s.open), dec(s.close)] as Span) : null,
);

// Scale for the week-schedule bars: 10 am to 6 pm.
export const SCALE_START = 10;
export const SCALE_END = 18;
export const SCALE_TICKS = [10, 12, 14, 16, 18] as const;

// Short, fixed line for Dr. Anish wherever hours are shown.
export const ANISH_HOURS = "Dr. Anish by appointment";
export const ANISH_HOURS_LONG =
  "Dr. Anish Kumar sees patients on appointment basis only.";

/** 16.5 -> "4:30 pm" (12-hour, lowercase am/pm, no leading zero). */
export function fmtHour(h: number): string {
  const hh = Math.floor(h);
  const m = Math.round((h - hh) * 60);
  const ap = hh >= 12 ? "pm" : "am";
  const h12 = hh % 12 || 12;
  return `${h12}${m ? `:${m < 10 ? "0" : ""}${m}` : ""} ${ap}`;
}

/** "16:00" (HH:MM string) -> "4 pm" */
export function fmtTime(t: string): string {
  return fmtHour(dec(t));
}

/** 10.5 -> "10:30" (bar labels, no am/pm). */
function fmtBare(h: number): string {
  const hh = Math.floor(h);
  const m = Math.round((h - hh) * 60);
  return `${hh % 12 || 12}${m ? `:${m < 10 ? "0" : ""}${m}` : ""}`;
}

/** Bar label: "10:30 to 12:30" (short morning bar), "2 to 6 pm", "11 am to 5 pm". */
export function barLabel(s: Span): string {
  if (s[0] >= 12) return `${fmtBare(s[0])} to ${fmtHour(s[1])}`;
  if (s[1] - s[0] >= 4) return `${fmtHour(s[0])} to ${fmtHour(s[1])}`;
  return `${fmtBare(s[0])} to ${fmtBare(s[1])}`;
}

/** Phone-width bar label: "10:30 to 12:30" -> "10:30", "2 to 6 pm" -> "2 to 6". */
export function barShort(s: Span): string {
  return s[1] - s[0] >= 3
    ? `${fmtBare(s[0])} to ${fmtBare(s[1])}`
    : fmtBare(s[0]);
}

/** [[10.5,12.5],[14,18]] -> "10:30 am to 12:30 pm and 2 pm to 6 pm" */
export function sessionsText(sessions: Span[], joiner = " and "): string {
  return sessions
    .map((s) => `${fmtHour(s[0])} to ${fmtHour(s[1])}`)
    .join(joiner);
}

/** Current wall-clock time in IST as { dow: 0-6 Mon-first, hr: decimal } */
export function nowIST(date = new Date()): { dow: number; hr: number } {
  const ist = new Date(
    date.toLocaleString("en-US", { timeZone: siteConfig.timezone }),
  );
  return {
    dow: (ist.getDay() + 6) % 7,
    hr: ist.getHours() + ist.getMinutes() / 60,
  };
}

export type OpenStatus =
  { open: true; until: string } | { open: false; next: string; lunch: boolean };

/** Open/closed for an explicit IST moment (dow Mon-first, hr decimal). */
export function openStatusFor(dow: number, hr: number): OpenStatus {
  const today = weekSessions[dow];
  if (today) {
    const cur = today.find((s) => hr >= s[0] && hr < s[1]);
    if (cur) return { open: true, until: fmtHour(cur[1]) };
    const later = today.find((s) => hr < s[0]);
    if (later) {
      // Between two sessions of the same day = lunch break.
      const lunch = today.some((s) => hr >= s[1]);
      return { open: false, next: `today at ${fmtHour(later[0])}`, lunch };
    }
  }
  for (let k = 1; k < 8; k++) {
    const di = (dow + k) % 7;
    const h = weekSessions[di];
    if (h) {
      const when = k === 1 ? "tomorrow" : DAY_NAMES[di];
      return {
        open: false,
        next: `${when} at ${fmtHour(h[0][0])}`,
        lunch: false,
      };
    }
  }
  return { open: false, next: "", lunch: false };
}

/** "Open now until 12:30 pm" / "Closed for lunch, opens today at 2 pm" */
export function openStatus(date = new Date()): OpenStatus {
  const { dow, hr } = nowIST(date);
  return openStatusFor(dow, hr);
}

/** One sentence for a status, e.g. "Closed for lunch, opens at 2 pm". */
export function statusLine(s: OpenStatus): string {
  if (s.open) return `Open now, until ${s.until}`;
  if (s.lunch)
    return `Closed for lunch, opens at ${s.next.replace("today at ", "")}`;
  return s.next ? `Closed now, opens ${s.next}` : "Closed now";
}

// Days sharing identical sessions, for display: Monday to Friday, Saturday.
export type HoursGroup = {
  days: string;
  text: string; // "10:30 am to 12:30 pm and 2 pm to 6 pm"
  dow: number[]; // JS day indices (Sun=0), for data-* hooks
};

const nameRange = (idx: number[]) =>
  idx.length === 1
    ? DAY_NAMES[idx[0]]
    : idx.every((v, k) => k === 0 || v === idx[k - 1] + 1)
      ? `${DAY_NAMES[idx[0]]} to ${DAY_NAMES[idx[idx.length - 1]]}`
      : `${idx
          .slice(0, -1)
          .map((i) => DAY_NAMES[i])
          .join(", ")} and ${DAY_NAMES[idx[idx.length - 1]]}`;

export function hoursGroups(): HoursGroup[] {
  const byKey = new Map<string, { s: Span[]; idx: number[] }>();
  weekSessions.forEach((s, i) => {
    if (!s) return;
    const key = JSON.stringify(s);
    const g = byKey.get(key) ?? { s, idx: [] };
    g.idx.push(i);
    byKey.set(key, g);
  });
  return [...byKey.values()].map((g) => ({
    days: nameRange(g.idx),
    text: sessionsText(g.s),
    dow: g.idx.map((i) => (i + 1) % 7),
  }));
}

/** "Monday to Friday 10:30 am to 12:30 pm and 2 pm to 6 pm, Saturday 11 am to 5 pm" */
export function hoursSentence(): string {
  return hoursGroups()
    .map((g) => `${g.days} ${g.text}`)
    .join(", ");
}

/** Same as hoursSentence (kept for existing callers). */
export function hoursLine(): string {
  return hoursSentence();
}

/** CTA-band line: clinic hours plus Dr. Anish by appointment. */
export function ctaHours(): string {
  return `Clinic hours: ${hoursSentence()}. ${ANISH_HOURS}.`;
}

/** Full weekday names the clinic is closed, in week order. */
export function closedDays(): string[] {
  return weekSessions
    .map((h, i): string | null => (h ? null : DAY_NAMES[i]))
    .filter((d): d is string => d !== null);
}

/**
 * Inner HTML for one week-schedule row track (used by the scripted
 * schedule charts): one bar per session, "Closed", and the "Now" line.
 */
export function trackHtml(
  i: number,
  now: { dow: number; hr: number } | null,
): string {
  const S = SCALE_START,
    E = SCALE_END;
  const pct = (h: number) => ((h - S) / (E - S)) * 100;
  const h = weekSessions[i];
  let out = h
    ? h
        .map(
          (s, k) =>
            `<i style="left:${pct(s[0])}%;width:${((s[1] - s[0]) / (E - S)) * 100}%;transition-delay:${(i * 0.07 + k * 0.12).toFixed(2)}s" title="${fmtHour(s[0])} to ${fmtHour(s[1])}" data-s="${barShort(s)}">${barLabel(s)}</i>`,
        )
        .join("")
    : '<em style="left:0">Closed</em>';
  if (now && i === now.dow && now.hr >= S && now.hr <= E)
    out += `<span class="now" style="left:${pct(now.hr)}%"></span>`;
  return out;
}

/** Tick labels for the bar scale: "10 am", "12 pm", ... */
export const SCALE_LABELS = SCALE_TICKS.map((t) => fmtHour(t));
