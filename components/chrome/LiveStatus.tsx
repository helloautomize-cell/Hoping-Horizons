"use client";

import { useEffect, useState } from "react";
import { nowIST, openStatusFor, type OpenStatus } from "@/lib/hours";

// Live open/closed status in IST. Clock reads happen in useEffect only:
// Next 16 cache components reject new Date() during prerender.
export function LiveStatus() {
  const [s, setS] = useState<OpenStatus | null>(null);
  useEffect(() => {
    const tick = () => {
      const { dow, hr } = nowIST();
      setS(openStatusFor(dow, hr));
    };
    const id = setTimeout(tick, 0);
    const iv = setInterval(tick, 60_000);
    return () => {
      clearTimeout(id);
      clearInterval(iv);
    };
  }, []);
  return (
    <span
      className={["sos-status", s?.open ? "sos-open" : ""].join(" ").trim()}
    >
      <i className="sos-dot" aria-hidden="true" />{" "}
      {s === null ? (
        "Clinic hours, IST"
      ) : s.open ? (
        <>
          <b>Open now</b> until {s.until}
        </>
      ) : (
        <>
          <b>Closed now</b>
          {s.next ? `, opens ${s.next}` : ""}
        </>
      )}
    </span>
  );
}
