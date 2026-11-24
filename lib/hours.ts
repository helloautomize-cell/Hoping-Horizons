// Clinic-hours helpers. All times are decimal hours in IST, Monday first.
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

const toDecimal = (d: { open: string; close: string }) => {
  const h = (s: string) => {
    const [hh, mm] = s.split(":").map(Number);
    return hh + mm / 60;
  };
  return [h(d.open), h(d.close)] as const;
};

export const weekDecimal = weekHours.map((d) => (d ? toDecimal(d) : null));

// Scale for the week-schedule bars: 12 pm to 8 pm (contact preview).
export const SCALE_START = 12;
export const SCALE_END = 20;

/** "16:30" -> "4:30 pm" (12-hour, lowercase am/pm, no leading zero). */
export function fmtHour(h: number): string {
  const hh = Math.floor(h);
  const m = Math.round((h - hh) * 60);
  const ap = hh >= 12 ? "pm" : "am";
  const h12 = hh % 12 || 12;
  return `${h12}${m ? `:${m < 10 ? "0" : ""}${m}` : ""} ${ap}`;
}

/** "16:00" (HH:MM string) -> "4 pm" */
export function fmtTime(t: string): string {
  const [hh, mm] = t.split(":").map(Number);
  return fmtHour(hh + mm / 60);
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
  { open: true; until: string } | { open: false; next: string };

/** Same as openStatus but for an explicit IST moment (dow Mon-first, hr decimal). */
export function openStatusFor(dow: number, hr: number): OpenStatus {
  const today = weekDecimal[dow];
  if (today && hr >= today[0] && hr < today[1]) {
    return { open: true, until: fmtHour(today[1]) };
  }
  for (let k = 0; k < 8; k++) {
    const di = (dow + k) % 7;
    const h = weekDecimal[di];
    if (h && (k > 0 || hr < h[0])) {
      const when = k === 0 ? "today" : k === 1 ? "tomorrow" : `${DAYS[di]}`;
      return { open: false, next: `${when} at ${fmtHour(h[0])}` };
    }
  }
  return { open: false, next: "" };
}

/** "Open now until 4 pm" / "Closed now, opens tomorrow at 1 pm" */
export function openStatus(date = new Date()): OpenStatus {
  const { dow, hr } = nowIST(date);
  return openStatusFor(dow, hr);
}

// Days sharing identical hours, for display. Non-consecutive days with the
// same hours join into one group: Mon+Fri, Tue-Thu, Sat.
export type HoursGroup = {
  days: string;
  open: string;
  close: string;
  dow: number[]; // JS day indices (Sun=0), for data-* hooks
};

export function hoursGroups(): HoursGroup[] {
  const byHours = new Map<string, number[]>();
  weekDecimal.forEach((h, i) => {
    if (!h) return;
    const key = `${h[0]}-${h[1]}`;
    byHours.set(key, [...(byHours.get(key) ?? []), i]);
  });
  const nameRange = (idx: number[]) =>
    idx.length === 1
      ? DAY_NAMES[idx[0]]
      : idx.length === 2
        ? `${DAY_NAMES[idx[0]]} and ${DAY_NAMES[idx[1]]}`
        : idx.every((v, k) => k === 0 || v === idx[k - 1] + 1)
          ? `${DAY_NAMES[idx[0]]} to ${DAY_NAMES[idx[idx.length - 1]]}`
          : `${idx
              .slice(0, -1)
              .map((i) => DAY_NAMES[i])
              .join(", ")} and ${DAY_NAMES[idx[idx.length - 1]]}`;
  return [...byHours.entries()].map(([key, idx]) => {
    const [o, c] = key.split("-").map(Number);
    return {
      days: nameRange(idx),
      open: fmtHour(o),
      close: fmtHour(c),
      dow: idx.map((i) => (i + 1) % 7),
    };
  });
}

/** "Monday and Friday 4 to 7 pm, Tuesday to Thursday 1 to 4 pm, ..." */
export function hoursSentence(): string {
  return hoursGroups()
    .map((g) => `${g.days} ${g.open.replace(/ (am|pm)$/, "")} to ${g.close}`)
    .join(", ");
}

/** Full weekday names the clinic is closed, in week order. */
export function closedDays(): string[] {
  return weekDecimal
    .map((h, i): string | null => (h ? null : DAY_NAMES[i]))
    .filter((d): d is string => d !== null);
}

/** One-line human summary, e.g. "Monday and Friday 4 to 7 pm, ..." */
export function hoursLine(): string {
  const parts: string[] = [];
  let i = 0;
  while (i < 7) {
    const h = weekDecimal[i];
    if (!h) {
      i++;
      continue;
    }
    let j = i;
    while (
      j + 1 < 7 &&
      weekDecimal[j + 1] &&
      weekDecimal[j + 1]![0] === h[0] &&
      weekDecimal[j + 1]![1] === h[1]
    )
      j++;
    const days = i === j ? DAY_NAMES[i] : `${DAY_NAMES[i]} to ${DAY_NAMES[j]}`;
    parts.push(`${days} ${fmtHour(h[0])} to ${fmtHour(h[1])}`);
    i = j + 1;
  }
  return parts.join(", ");
}
