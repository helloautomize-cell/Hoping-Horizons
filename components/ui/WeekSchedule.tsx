"use client";

import { useEffect, useState } from "react";
import { useInView } from "@/lib/use-in-view";
import {
  DAYS,
  SCALE_END,
  SCALE_LABELS,
  SCALE_START,
  barLabel,
  barShort,
  fmtHour,
  nowIST,
  openStatusFor,
  weekSessions,
} from "@/lib/hours";
import { ConfirmChip } from "./ConfirmChip";
import { siteConfig } from "@/lib/site-config";

// Week schedule: one bar per session on a 10 am to 6 pm scale, today highlighted, a live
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
        className={["wk", wkIn ? "in" : ""].join(" ").trim()}
        aria-label="Clinic hours"
      >
        <div className="wk-h" aria-hidden="true">
          <span />
          <div>
            {SCALE_LABELS.map((l) => (
              <span key={l}>{l}</span>
            ))}
          </div>
        </div>
        {weekSessions.map((h, i) => (
          <div
            className={["wk-r", now && i === now.dow ? "today" : ""]
              .join(" ")
              .trim()}
            key={DAYS[i]}
          >
            <span>{DAYS[i]}</span>
            <div className="tr">
              {h ? (
                h.map((s, k) => (
                  <i
                    key={k}
                    title={`${fmtHour(s[0])} to ${fmtHour(s[1])}`}
                    data-s={barShort(s)}
                    style={{
                      left: `${pct(s[0])}%`,
                      width: `${((s[1] - s[0]) / span) * 100}%`,
                      transitionDelay: `${i * 0.07 + k * 0.12}s`,
                    }}
                  >
                    {barLabel(s)}
                  </i>
                ))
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
        className={["st2", status?.open ? "open" : ""].join(" ").trim()}
        style={{ marginTop: 16 }}
      >
        <i aria-hidden="true" />
        <span>
          {status
            ? status.open
              ? "Open now "
              : status.lunch
                ? "Closed for lunch "
                : "Closed now "
            : "Clinic hours "}
          <em>
            {status
              ? status.open
                ? `until ${status.until} IST`
                : status.lunch
                  ? `opens at ${status.next.replace("today at ", "")} IST`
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
