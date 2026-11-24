"use client";
import { useSyncExternalStore } from "react";

// A / A+ text-size switch in the utility strip. The html[data-ts] attribute
// scales every rem-based size; the choice persists in localStorage and is
// restored before paint by the inline script in the root layout.
//
// data-ts is an external store (the layout's inline script may set it before
// hydration), so we subscribe to it instead of mirroring it into state.
export function TextSize() {
  const plus = useSyncExternalStore(
    (notify) => {
      const obs = new MutationObserver(notify);
      obs.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-ts"],
      });
      return () => obs.disconnect();
    },
    () => document.documentElement.dataset.ts === "plus",
    () => false,
  );
  const apply = (on: boolean) => {
    if (on) {
      document.documentElement.dataset.ts = "plus";
      try {
        localStorage.setItem("hh-ts", "plus");
      } catch {}
    } else {
      delete document.documentElement.dataset.ts;
      try {
        localStorage.removeItem("hh-ts");
      } catch {}
    }
  };
  return (
    <span className="tsz" role="group" aria-label="Text size">
      <button
        type="button"
        aria-pressed={!plus}
        onClick={() => apply(false)}
      >
        A
      </button>
      <button type="button" aria-pressed={plus} onClick={() => apply(true)}>
        A+
      </button>
    </span>
  );
}
