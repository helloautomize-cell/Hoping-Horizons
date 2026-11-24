"use client";

import { useEffect, useState } from "react";
import { useInView } from "@/lib/use-in-view";
import {
  DAYS,
  SCALE_END,
  SCALE_START,
  fmtHour,
  nowIST,
  openStatusFor,
  weekDecimal,
} from "@/lib/hours";
import { ConfirmChip } from "./ConfirmChip";
import { siteConfig } from "@/lib/site-config";

// Week schedule: bars on a 12 pm to 8 pm scale, today highlighted, a live
// "Now" line in IST and an open/closed status. Recomputes every minute.
// The clock reads happen in useEffect so prerender output stays stable.
export function WeekSchedule({ className = "" }: { className?: string }) {
  const [wkRef, wkIn] = useInView<HTMLDivElement>();
  const [now, setNow] = useState<{ dow: number; hr: number } | null>(null);

  useEffect(() => {
    const tick = () => setNow(nowIST());
    tick();
    const t = setInterval(tick, 60_000);
    return () => clearInterval(t);
  }, []);

  const status = now ? openStatusFor(now.dow, now.hr) : null;
  const span = SCALE_END - SCALE_START;
  const pct = (h: number) => ((h - SCALE_START) / span) * 100;

  return (
    <div className={className}>
      <div
        ref={wkRef}
        className={`wk${wkIn ? "in" : ""}`}
        aria-label="Clinic hours"
      >
        <div className="wk-h" aria-hidden="true">
          <span />
          <div>
            <span>12 pm</span>
            <span>2 pm</span>
            <span>4 pm</span>
            <span>6 pm</span>
            <span>8 pm</span>
          </div>
        </div>
        {weekDecimal.map((h, i) => (
          <div
            className={`wk-r${now && i === now.dow ? "today" : ""}`}
            key={DAYS[i]}
          >
            <span>{DAYS[i]}</span>
            <div className="tr">
              {h ? (
                <i
                  style={{
                    left: `${pct(h[0])}%`,
                    width: `${((h[1] - h[0]) / span) * 100}%`,
                    transitionDelay: `${i * 0.07}s`,
                  }}
                >
                  {fmtHour(h[0])} to {fmtHour(h[1])}
                </i>
              ) : (
                <em style={{ left: 0 }}>Closed</em>
              )}
              {now &&
              i === now.dow &&
              now.hr >= SCALE_START &&
              now.hr <= SCALE_END ? (
                <span className="now" style={{ left: `${pct(now.hr)}%` }} />
              ) : null}
            </div>
          </div>
        ))}
      </div>
      <p
        className={`st2${status?.open ? "open" : ""}`}
        style={{ marginTop: 16 }}
      >
        <i aria-hidden="true" />
        <span>
          {status
            ? status.open
              ? "Open now "
              : "Closed now"
            : "Clinic hours "}
          <em>
            {status
              ? status.open
                ? `until ${status.until} IST`
                : `opens ${status.next} IST`
              : "shown in IST"}
          </em>
        </span>
      </p>
      <p className="wk-note">
        {siteConfig.holidaysNote.includes("CONFIRM") ? (
          <>
            Closed on some public holidays <ConfirmChip>holidays</ConfirmChip>
          </>
        ) : (
          siteConfig.holidaysNote
        )}
      </p>
    </div>
  );
}
