"use client";

import { useEffect, useState } from "react";

type Item = { title: string; sub?: string };

// Tickable cards; state persists in localStorage and never leaves the device.
export function Checklist({
  id,
  items,
  className = "",
}: {
  id: string;
  items: Item[];
  className?: string;
}) {
  const key = `hh-checklist-${id}`;
  const [checked, setChecked] = useState<boolean[]>(() =>
    items.map(() => false),
  );
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Async read: keeps the hydration render identical to SSR (all unchecked)
    // and satisfies the no-sync-setState-in-effect rule.
    const t = setTimeout(() => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const arr = JSON.parse(raw) as boolean[];
          setChecked(items.map((_, i) => !!arr[i]));
        }
      } catch {
        /* ignore */
      }
      setReady(true);
    }, 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const toggle = (i: number) => {
    const next = checked.map((c, k) => (k === i ? !c : c));
    setChecked(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const done = checked.filter(Boolean).length;

  return (
    <div className={className}>
      <div className="bring" role="group" aria-label="Checklist">
        {items.map((it, i) => (
          <label key={i}>
            <input
              type="checkbox"
              checked={ready ? checked[i] : false}
              onChange={() => toggle(i)}
            />
            <span>
              <b>{it.title}</b>
              {it.sub ? <span>{it.sub}</span> : null}
            </span>
          </label>
        ))}
      </div>
      <p className="bring-count" aria-live="polite">
        {done} of {items.length} ticked off. This list stays on your device.
      </p>
    </div>
  );
}
