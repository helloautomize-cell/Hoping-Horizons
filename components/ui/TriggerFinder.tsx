"use client";

import { useState } from "react";
import Link from "next/link";

export type TriggerChip = {
  label: string;
  result: string;
  book?: boolean;
};

type Props = {
  chips: TriggerChip[];
  note?: string;
};

// Multi-select chip picker: tap what applies, matching guidance appears in
// the result panel. Selections stay on the page; nothing is sent.
export function TriggerFinder({ chips, note }: Props) {
  const [on, setOn] = useState<boolean[]>(() => chips.map(() => false));
  const selected = chips.filter((_, i) => on[i]);

  return (
    <div className="chk">
      <div>
        <div className="chips" role="group" aria-label="Select what applies">
          {chips.map((c, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={on[i]}
              onClick={() =>
                setOn((prev) => prev.map((v, k) => (k === i ? !v : v)))
              }
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>
      <div className="res" aria-live="polite">
        <small>What it suggests</small>
        {selected.length ? (
          <ul className="tf-list">
            {selected.map((c, i) => (
              <li key={i}>
                <b>{c.label}</b>
                <p>{c.result}</p>
                {c.book ? <Link href="/book/">Book a visit</Link> : null}
              </li>
            ))}
          </ul>
        ) : (
          <>
            <b>Select what applies</b>
            <p>Matching guidance will appear here.</p>
          </>
        )}
        {note ? <p className="note">{note}</p> : null}
      </div>
      {/* All guidance, in the DOM for no-JS readers and crawlers. */}
      <div className="sr-only">
        <ul>
          {chips.map((c, i) => (
            <li key={i}>
              <b>{c.label}.</b> {c.result}
              {c.book ? " You can book a visit." : ""}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
