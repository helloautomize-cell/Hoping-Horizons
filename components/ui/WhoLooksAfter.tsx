"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// "Who looks after what": Dr. Pallavi's Venn diagram (Nov 2026), drawn as a
// bento. Two capsules (Psychiatry, Pulmonology) slide together on scroll and
// their overlap becomes the shared column. Both specialities carry equal
// weight. Solid colours only, no gradients. On phones the columns stack as
// cards under a sticky mini Venn that follows the card in view.

type Key = "psy" | "both" | "pulm";

const PALLAVI = "/images/clinic/dr-pallavi-headshot-square.jpg";
const ANISH = "/images/doctors/avatar-anish.jpg";

const COLS: {
  k: Key;
  who: string;
  h: string;
  items: [string, string][];
}[] = [
  {
    k: "psy",
    who: "Dr. Pallavi Rajhans",
    h: "Psychiatry",
    items: [
      ["Anxiety", "/psychiatry/anxiety/"],
      ["Depression", "/psychiatry/depression/"],
      ["OCD", "/psychiatry/ocd/"],
      ["ADHD", "/psychiatry/adhd/"],
      ["Mood disorders", "/psychiatry/bipolar-disorder/"],
    ],
  },
  {
    k: "both",
    who: "Both doctors",
    h: "Shared areas",
    items: [
      ["Sleep disorders", "/psychiatry/insomnia/"],
      ["Breathlessness", "/mind-and-lungs/"],
      ["Tobacco dependence", "/quit-smoking/"],
    ],
  },
  {
    k: "pulm",
    who: "Dr. Anish Kumar",
    h: "Pulmonology",
    items: [
      ["Asthma", "/pulmonology/asthma/"],
      ["COPD", "/pulmonology/copd/"],
      ["Chronic cough", "/pulmonology/chronic-cough/"],
      ["Lung infections", "/pulmonology/chest-infections/"],
      ["Lung diseases", "/pulmonology/interstitial-lung-disease/"],
    ],
  },
];

const TAG: [string, boolean][] = [
  ["Independent", false],
  ["expertise.", false],
  ["Collaborative", true],
  ["care.", true],
];

const ARR = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.4"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

// Small line icons for the shared rows (sleep, breath, tobacco).
const SHARED_ICON: Record<string, React.ReactNode> = {
  "Sleep disorders": (
    <path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5Z" />
  ),
  Breathlessness: (
    <path d="M3 9h10.5a2.5 2.5 0 1 0-2.5-2.5M3 13h15a2.5 2.5 0 1 1-2.5 2.5M3 17h7" />
  ),
  "Tobacco dependence": (
    <>
      <path d="M3 14h13v4H3z" />
      <path d="M19 14v4M17 7c0-2 2-2 2-4M4 4l16 16" />
    </>
  ),
};

function Glyph({ k }: { k: Key }) {
  if (k === "both")
    return (
      <svg viewBox="0 0 48 32" className="wlv-gl" aria-hidden="true">
        <circle cx="17" cy="16" r="13" />
        <circle cx="31" cy="16" r="13" />
        <path
          className="wlv-ln"
          d="M24 5.2a13 13 0 0 1 0 21.6a13 13 0 0 1 0-21.6Z"
        />
      </svg>
    );
  return (
    <svg
      viewBox={k === "psy" ? "0 0 240 200" : "0 0 240 220"}
      className="wlv-gl ill-s"
      aria-hidden="true"
    >
      <use href={k === "psy" ? "#sy-brain" : "#sy-lungs"} />
    </svg>
  );
}

function Avatars({ k }: { k: Key }) {
  if (k === "both")
    return (
      <span className="wlv-av wlv-two">
        <img src={PALLAVI} alt="" loading="lazy" />
        <img src={ANISH} alt="" loading="lazy" />
      </span>
    );
  return (
    <span className="wlv-av">
      <img src={k === "psy" ? PALLAVI : ANISH} alt="" loading="lazy" />
    </span>
  );
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export function WhoLooksAfter({
  showFact = true,
  className = "",
  kicker = "kicker",
}: {
  showFact?: boolean;
  className?: string;
  kicker?: string; // the page's eyebrow class ("kicker" on home, "eyebrow" elsewhere)
}) {
  const root = useRef<HTMLElement | null>(null);
  const [hot, setHot] = useState<Key | null>(null);

  useEffect(() => {
    const sec = root.current;
    if (!sec) return;
    const venn = sec.querySelector<HTMLElement>(".wlv-v");
    const tag = sec.querySelector<HTMLElement>(".wlv-tag");
    const words = [...sec.querySelectorAll<HTMLElement>(".wlv-tag > span")];
    const cards = [...sec.querySelectorAll<HTMLElement>(".wlv-c")];
    const ups = [...sec.querySelectorAll<HTMLElement>("[data-up]")];
    const rm = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // One-shot entrance for headings, columns, fact.
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.classList.add("wlv-in");
            io.unobserve(e.target);
          }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    if (rm) ups.forEach((u) => u.classList.add("wlv-in"));
    else ups.forEach((u) => io.observe(u));

    let raf = 0;
    let near = false;
    let lastAct = "";
    const frame = () => {
      raf = 0;
      const vh = innerHeight;
      // 1. Capsules glide together: offset 1 -> 0 as the diagram rises.
      if (venn) {
        const t = venn.getBoundingClientRect().top;
        const p = rm ? 1 : clamp01((vh * 0.92 - t) / (vh * 0.5));
        venn.style.setProperty("--vp", p.toFixed(3));
        if (p > 0.55) venn.classList.add("wlv-met");
      }
      // 2. Tagline fills word by word.
      if (tag) {
        const t = tag.getBoundingClientRect().top;
        const p = rm ? 1 : clamp01((vh * 0.95 - t) / (vh * 0.3));
        const lit = Math.round(p * words.length);
        words.forEach((w, i) => w.classList.toggle("wlv-on", i < lit));
        sec.style.setProperty("--tp", p.toFixed(3));
      }
      // 3. Phones: which card sits under the sticky map.
      let activeKey = "";
      let nearestDistance = Infinity;
      for (const c of cards) {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - vh * 0.5);
        if (d < nearestDistance && r.bottom > 0 && r.top < vh) {
          nearestDistance = d;
          activeKey = c.dataset.k ?? "";
        }
      }
      if (activeKey !== lastAct) {
        lastAct = activeKey;
        sec.dataset.act = activeKey;
      }
    };
    const req = () => {
      if (near && !raf) raf = requestAnimationFrame(frame);
    };
    const nio = new IntersectionObserver(
      (es) => {
        near = es[0]?.isIntersecting ?? false;
        req();
      },
      { rootMargin: "200px 0px" },
    );
    nio.observe(sec);
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    near = true;
    req();
    return () => {
      io.disconnect();
      nio.disconnect();
      removeEventListener("scroll", req);
      removeEventListener("resize", req);
      cancelAnimationFrame(raf);
    };
  }, []);

  const jump = (k: Key) => {
    const el = root.current?.querySelector<HTMLElement>(
      `.wlv-c[data-k="${k}"]`,
    );
    el?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "center",
    });
  };

  return (
    <section
      ref={root}
      className={["wlv", className].join(" ").trim()}
      aria-labelledby="wlw-h"
      data-act="psy"
    >
      <div className="w">
        <div className="wlv-h" data-up="">
          <span className={kicker}>Who looks after what</span>
          <h2 className="h2" id="wlw-h">
            Two specialities, <span className="it">side by side.</span>
          </h2>
          <p className="wlv-lede">
            Each doctor leads in their own field. Where the mind and the lungs
            overlap, they look after it together.
          </p>
        </div>

        <div
          className="wlv-v"
          data-hot={hot ?? ""}
          onMouseLeave={() => setHot(null)}
        >
          {/* Drawn Venn: fills, the shared overlap, then outlines on top. */}
          <i className="wlv-cap wlv-l" aria-hidden="true" />
          <i className="wlv-cap wlv-r" aria-hidden="true" />
          <i className="wlv-lens" aria-hidden="true" />
          <i className="wlv-ol wlv-l" aria-hidden="true" />
          <i className="wlv-ol wlv-r" aria-hidden="true" />

          {/* Phones: sticky mini Venn that follows the card in view. */}
          <div
            className="wlv-map"
            role="group"
            aria-label="Jump to a speciality"
          >
            <button type="button" className="m-l" onClick={() => jump("psy")}>
              Psychiatry
            </button>
            <svg viewBox="0 0 200 100" aria-hidden="true">
              <circle className="f-l" cx="75" cy="50" r="44" />
              <circle className="f-r" cx="125" cy="50" r="44" />
              <path
                className="f-m"
                d="M100 13.8A44 44 0 0 1 100 86.2A44 44 0 0 1 100 13.8Z"
              />
              <circle className="o-l" cx="75" cy="50" r="44" />
              <circle className="o-r" cx="125" cy="50" r="44" />
            </svg>
            <button
              type="button"
              className="m-m"
              aria-label="Shared areas"
              onClick={() => jump("both")}
            />
            <button type="button" className="m-r" onClick={() => jump("pulm")}>
              Pulmonology
            </button>
          </div>

          {COLS.map((c) => (
            <div
              className={["wlv-c", "c-" + c.k].join(" ")}
              data-k={c.k}
              key={c.k}
              onMouseEnter={() => setHot(c.k)}
              onFocus={() => setHot(c.k)}
              onBlur={() => setHot(null)}
            >
              <div className="wlv-who">
                <Avatars k={c.k} />
                <small>{c.who}</small>
              </div>
              <div className="wlv-hd">
                <Glyph k={c.k} />
                <h3>{c.h}</h3>
                <span className="wlv-n" aria-hidden="true">
                  {String(c.items.length).padStart(2, "0")}
                </span>
              </div>
              <ul>
                {c.items.map(([t, href], i) => (
                  <li key={t} style={{ "--i": i } as React.CSSProperties}>
                    <Link href={href}>
                      {c.k === "both" ? (
                        <svg
                          className="wlv-si"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          {SHARED_ICON[t]}
                        </svg>
                      ) : null}
                      <span className="wlv-t">{t}</span>
                      <span className="wlv-ar">{ARR}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="wlv-stem" aria-hidden="true">
          <i />
        </div>
        <p className="wlv-tag">
          {TAG.map(([w, it], i) => (
            <span key={i} className={it ? "it" : undefined}>
              {w}{" "}
            </span>
          ))}
        </p>
        {showFact ? (
          <div className="wlv-fact" data-up="">
            <span className="wlv-fi" aria-hidden="true">
              <svg viewBox="0 0 240 220">
                <use href="#sy-lungs" />
              </svg>
            </span>
            <p>
              <small>From her AIIMS research</small>
              Dr. Pallavi&apos;s MD thesis at AIIMS studied the mental health of
              children and teenagers with asthma.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
