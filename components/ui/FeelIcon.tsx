import type { ReactNode } from "react";

// Feel-row icons ("| icon: key" meta, feel-icons.md). Hand-drawn on a 24x24
// grid: 2px round stroke in ink (currentColor on a sand tile) plus one small
// solid amber shape as the second tone. aria-hidden; the row title carries
// the meaning. Unknown keys fail the build in lib/content/sections.ts.
const A = "#F29D0F";

const DRAW: Record<string, ReactNode> = {
  // ---- body areas ----
  head: (
    <>
      <path d="M8.5 21v-4.2c-2.3-1.3-3.7-3.7-3.7-6.6C4.8 5.9 7.8 3 11.6 3c4 0 7.1 2.9 7.1 6.9 0 1.5-.5 3-1.3 4.1l.6 1.5-2.3.6c-.5 1.4-.7 2.9-.7 4.9" />
      <circle cx="13.6" cy="9.8" r="1.3" fill={A} stroke="none" />
    </>
  ),
  heart: (
    <>
      <path d="M12 20.5S4 15.4 4 9.8A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8c0 5.6-8 10.7-8 10.7z" />
      <circle cx="12" cy="11.6" r="1.6" fill={A} stroke="none" />
    </>
  ),
  lungs: (
    <>
      <path d="M12 3v5" />
      <path d="M12 8c-2 0-3 1.3-5 1" />
      <path d="M12 8c2 0 3 1.3 5 1" />
      <path d="M11.5 9.3C10 10.4 9.5 11 8.4 10.4 5.9 9.2 3 11.7 3 15.4c0 3.3 1.7 5.1 4.4 5.1 2.5 0 4.1-1.9 4.1-5.3V9.3" />
      <path d="M12.5 9.3c1.5 1.1 2 1.7 3.1 1.1 2.5-1.2 5.4 1.3 5.4 5 0 3.3-1.7 5.1-4.4 5.1-2.5 0-4.1-1.9-4.1-5.3V9.3" />
      <circle cx="16.9" cy="15" r="1.3" fill={A} stroke="none" />
    </>
  ),
  chest: (
    <>
      <path d="M7 3C4.5 5 3 8 3 11.5 3 16 4.5 19 7 21" />
      <path d="M17 3c2.5 2 4 5 4 8.5 0 4.5-1.5 7.5-4 9.5" />
      <path d="M12 5v14" />
      <path d="M12 8.5H8.8M12 12.5H8.4M12 16.5H8.8" />
      <path d="M12 8.5h3.2M12 12.5h3.6M12 16.5h3.2" />
      <circle cx="12" cy="19" r="1.3" fill={A} stroke="none" />
    </>
  ),
  throat: (
    <>
      <path d="M9 3v5.4c0 1.6-.7 2.5-1.7 3.3C6.3 12.5 6 13.7 6 15v6" />
      <path d="M15.5 3v18" />
      <circle cx="11" cy="13.4" r="1.4" fill={A} stroke="none" />
    </>
  ),
  stomach: (
    <>
      <path d="M17 3v5a4 4 0 0 1-4 4H9.5A5.5 5.5 0 0 0 4 17.5v.3a5.3 5.3 0 0 0 10.6 0h.9A6.5 6.5 0 0 0 22 11.3V3" />
      <circle cx="12.5" cy="15.8" r="1.4" fill={A} stroke="none" />
    </>
  ),
  shoulders: (
    <>
      <circle cx="12" cy="6.5" r="3.2" />
      <path d="M3.5 20.5c1-4.6 4.6-7.2 8.5-7.2s7.5 2.6 8.5 7.2" />
      <circle cx="17.4" cy="17.3" r="1.3" fill={A} stroke="none" />
    </>
  ),
  hands: (
    <>
      <path d="M8 11V6.2a1.6 1.6 0 0 1 3.2 0V10" />
      <path d="M11.2 10V4.7a1.6 1.6 0 0 1 3.2 0V10" />
      <path d="M14.4 10.5V6.2a1.6 1.6 0 0 1 3.2 0v5.3" />
      <path d="M8 11.5 6.2 9.7a1.6 1.6 0 0 0-2.3 2.3l3.8 5.5c1 1.4 2.4 2 4 2h4.3a4.5 4.5 0 0 0 4.5-4.5v-3.4a1.6 1.6 0 0 0-3.2 0" />
      <circle cx="13.1" cy="14.6" r="1.4" fill={A} stroke="none" />
    </>
  ),
  legs: (
    <>
      <path d="M9.5 3v7.5L6 20.5" />
      <path d="M14.5 3v6.5l4 10" />
      <path d="M14.5 9.5l-4 1" />
      <circle cx="12" cy="10.2" r="1.3" fill={A} stroke="none" />
    </>
  ),
  ankles: (
    <>
      <path d="M8 3v10c0 3 1 4.3 1.5 6.5H20a1.8 1.8 0 0 0 0-3.6l-4.5-1a4.5 4.5 0 0 1-3.5-4.4V3" />
      <circle cx="13" cy="13.3" r="1.3" fill={A} stroke="none" />
    </>
  ),
  nose: (
    <>
      <path d="M10.5 4c-.6 4-1.3 7.2-2.6 10.2C6.9 16.4 6 18 6 19.4A2.6 2.6 0 0 0 8.6 22h2.2" />
      <path d="M13.8 21a2.3 2.3 0 0 0 2.2-3" />
      <circle cx="15.4" cy="16.8" r="1.3" fill={A} stroke="none" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6.5 6 12 6s9.5 6 9.5 6-4 6-9.5 6S2.5 12 2.5 12z" />
      <circle cx="12" cy="12" r="2.2" fill={A} stroke="none" />
    </>
  ),
  ear: (
    <>
      <path d="M17.5 9.5a5.5 5.5 0 0 0-11 0c0 2.5 1.2 4 2.6 5.3 1.3 1.3 1.9 2.4 1.9 4.2a3 3 0 0 0 6 0" />
      <path d="M14.2 9.5a2.2 2.2 0 0 0-4.4 0c0 1.4.7 2.2 1.6 3" />
      <circle cx="10.6" cy="17.2" r="1.2" fill={A} stroke="none" />
    </>
  ),
  skin: (
    <>
      <path d="M12 3c5 0 8 2.8 8 8 0 6-3 10-8 10s-8-4-8-10c0-5.2 3-8 8-8z" />
      <circle cx="10" cy="9.8" r="1" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="11.8" r="1" fill="currentColor" stroke="none" />
      <circle cx="10.8" cy="15.4" r="1.4" fill={A} stroke="none" />
    </>
  ),

  // ---- everyday signs ----
  moon: (
    <>
      <path d="M20.2 14.3A8.5 8.5 0 1 1 9.7 3.6a7 7 0 0 0 10.5 10.7z" />
      <circle cx="17.3" cy="6" r="1.3" fill={A} stroke="none" />
    </>
  ),
  cloud: (
    <>
      <path d="M7 18.5h10.5a4.3 4.3 0 0 0 .7-8.5A6 6 0 0 0 6.6 9.3 4.7 4.7 0 0 0 7 18.5z" />
      <circle cx="12" cy="21.3" r="1.3" fill={A} stroke="none" />
    </>
  ),
  bolt: (
    <>
      <path d="M13.5 2.5 5 14h5.5L9 21.5 18.5 10h-5.5z" />
      <circle cx="19.2" cy="18.5" r="1.4" fill={A} stroke="none" />
    </>
  ),
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5v6" />
      <circle cx="12" cy="17" r="1.5" fill={A} stroke="none" />
    </>
  ),
  calendar: (
    <>
      <rect x="4" y="6" width="16" height="15" rx="2.5" />
      <path d="M4 10.5h16" />
      <path d="M8.5 3.5v4M15.5 3.5v4" />
      <circle cx="14.8" cy="15.5" r="1.5" fill={A} stroke="none" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5.2l3.4 1.8" />
      <circle cx="12" cy="12" r="1.4" fill={A} stroke="none" />
    </>
  ),
  people: (
    <>
      <circle cx="8.5" cy="8.3" r="3.1" />
      <path d="M2.6 20c.6-3.7 3-5.7 6.2-5.7s5.5 2 6.1 5.7" />
      <circle cx="17" cy="9.2" r="2.4" />
      <path d="M13.9 20c.3-2.8 1.9-4.3 4.2-4.3s3.7 1.5 4 4.3" />
      <circle cx="13.2" cy="11.2" r="1.2" fill={A} stroke="none" />
    </>
  ),
  drop: (
    <>
      <path d="M12 3.5s5.5 6.4 5.5 10.5a5.5 5.5 0 0 1-11 0C6.5 9.9 12 3.5 12 3.5z" />
      <circle cx="12" cy="14.6" r="1.4" fill={A} stroke="none" />
    </>
  ),
  thermometer: (
    <>
      <path d="M10.4 5a1.8 1.8 0 0 1 3.6 0v8.2a4.7 4.7 0 1 1-3.6 0z" />
      <path d="M12.2 8v7" />
      <circle cx="12.2" cy="17.4" r="1.7" fill={A} stroke="none" />
    </>
  ),
  loop: (
    <>
      <path d="M20.5 12a8.5 8.5 0 1 1-2.9-6.4" />
      <path d="M17.6 2.6v3h-3.1" />
      <circle cx="12" cy="12" r="1.3" fill={A} stroke="none" />
    </>
  ),
  speech: (
    <>
      <path d="M12 4c-4.7 0-8.5 3-8.5 7s3.8 7 8.5 7c.9 0 1.8-.1 2.6-.3l4.4 2.8-.6-3.7c1.8-1.3 3.1-3.2 3.1-5.8 0-4-4.3-7-9.5-7z" />
      <circle cx="12" cy="11" r="1.4" fill={A} stroke="none" />
    </>
  ),
  spark: (
    <>
      <path d="M12 3c.7 4.3 2.3 5.9 6.5 6.5-4.2.6-5.8 2.2-6.5 6.5-.7-4.3-2.3-5.9-6.5-6.5 4.2-.6 5.8-2.2 6.5-6.5z" />
      <circle cx="18.6" cy="18" r="1.4" fill={A} stroke="none" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 2.6v5.9c0 4.7-3 7.8-7 9.5-4-1.7-7-4.8-7-9.5V5.6z" />
      <circle cx="12" cy="11.4" r="1.4" fill={A} stroke="none" />
    </>
  ),
  scale: (
    <>
      <path d="M12 4v16" />
      <path d="M8.5 20.5h7" />
      <path d="M4.5 7.5h15" />
      <path d="M5 7.5l-2.3 5.5a2.8 2.8 0 0 0 4.6 0z" />
      <path d="M19 7.5l-2.3 5.5a2.8 2.8 0 0 0 4.6 0z" />
      <circle cx="12" cy="7.5" r="1.3" fill={A} stroke="none" />
    </>
  ),
  home: (
    <>
      <path d="M4 11.5 12 4l8 7.5" />
      <path d="M6.3 9.5V20h11.4V9.5" />
      <path d="M10 20v-5.5h4V20" />
      <rect x="15.6" y="11.8" width="2.2" height="2.2" rx="0.4" fill={A} stroke="none" />
    </>
  ),
  briefcase: (
    <>
      <rect x="3.5" y="8" width="17" height="12" rx="2.5" />
      <path d="M3.5 13h17" />
      <path d="M9 8V6.3a1.8 1.8 0 0 1 1.8-1.8h2.4A1.8 1.8 0 0 1 15 6.3V8" />
      <circle cx="12" cy="13" r="1.4" fill={A} stroke="none" />
    </>
  ),
  book: (
    <>
      <path d="M4.5 5.5c2.7-1 5.7-.7 7.5 1v13c-1.8-1.7-4.8-2-7.5-1z" />
      <path d="M19.5 5.5c-2.7-1-5.7-.7-7.5 1v13c1.8-1.7 4.8-2 7.5-1z" />
      <circle cx="15.8" cy="12" r="1.3" fill={A} stroke="none" />
    </>
  ),
  pill: (
    <>
      <rect x="4.5" y="8.5" width="15" height="9" rx="4.5" transform="rotate(-45 12 13)" />
      <path d="M8.8 9.8l6.4 6.4" />
      <circle cx="16.4" cy="8.6" r="1.4" fill={A} stroke="none" />
    </>
  ),
  smoke: (
    <>
      <path d="M7 20.5c0-2.8 1.8-3.7 1.8-6.2S7 11 7 8.3 8.8 5.7 8.8 3.7" />
      <path d="M12.5 20.5c0-2.8 1.8-3.7 1.8-6.2s-1.8-3.3-1.8-6" />
      <path d="M17.5 20.5c0-2.8 1.8-3.7 1.8-6.2s-1.8-3.3-1.8-6 1.8-3 1.8-5.3" />
      <circle cx="14.5" cy="4.2" r="1.3" fill={A} stroke="none" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1.4" fill={A} stroke="none" />
    </>
  ),
  baby: (
    <>
      <circle cx="12" cy="14" r="7" />
      <path d="M12 7c.8-1.5 2.8-1.5 3.2-.2" />
      <circle cx="9.8" cy="13.2" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="14.2" cy="13.2" r="0.9" fill="currentColor" stroke="none" />
      <path d="M10 16.4c1.2 1 2.8 1 4 0" />
      <circle cx="16.4" cy="6.3" r="1.1" fill={A} stroke="none" />
    </>
  ),
};

/** Feel-row icon in the 46px sand tile. Unknown keys render nothing —
 *  the content validator fails the build on them first. */
export function FeelIcon({ icon }: { icon?: string }) {
  const d = icon ? DRAW[icon] : undefined;
  if (!d) return null;
  return (
    <span className="ico fico">
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {d}
      </svg>
    </span>
  );
}

/** BodyMap signature items carry "| hotspot: key". */
export function hotspotValue(meta?: string) {
  return meta?.startsWith("hotspot:") ? meta.slice(8).trim() : undefined;
}

/** Back-compat name for BodyMap items. */
export function HotIcon({ spot }: { spot?: string }) {
  return <FeelIcon icon={spot} />;
}
