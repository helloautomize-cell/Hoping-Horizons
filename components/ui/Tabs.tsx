"use client";

import { useId, useRef, useState } from "react";

type Tab = { label: string; panel: React.ReactNode };

// Pill tabs (native buttons, full ARIA tablist semantics + arrow keys).
export function Tabs({
  items,
  className = "",
}: {
  items: Tab[];
  className?: string;
}) {
  const [sel, setSel] = useState(0);
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent) => {
    const n = items.length;
    let i = sel;
    if (e.key === "ArrowRight") i = (sel + 1) % n;
    else if (e.key === "ArrowLeft") i = (sel + n - 1) % n;
    else if (e.key === "Home") i = 0;
    else if (e.key === "End") i = n - 1;
    else return;
    e.preventDefault();
    setSel(i);
    refs.current[i]?.focus();
  };

  return (
    <div className={className}>
      <div className="tabs" role="tablist" onKeyDown={onKey}>
        {items.map((t, i) => (
          <button
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-t${i}`}
            aria-selected={sel === i}
            aria-controls={`${uid}-p${i}`}
            tabIndex={sel === i ? 0 : -1}
            onClick={() => setSel(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="panes">
        {items.map((t, i) => (
          <div
            key={i}
            role="tabpanel"
            id={`${uid}-p${i}`}
            aria-labelledby={`${uid}-t${i}`}
            className={["pane", sel === i ? "on" : ""].join(" ").trim()}
            hidden={sel !== i ? ("until-found" as never) : false}
          >
            {t.panel}
          </div>
        ))}
      </div>
    </div>
  );
}
