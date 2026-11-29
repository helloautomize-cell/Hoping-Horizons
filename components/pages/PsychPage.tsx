"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { ctaHours } from "@/lib/hours";
import { siteConfig } from "@/lib/site-config";

// Psychiatry hub page.

const BOOK = "/book/";
const PALLAVI = "/images/clinic/dr-pallavi-headshot-square.jpg";
const ANISH = "/images/doctors/avatar-anish.jpg";
const PROFILE = "/doctors/dr-pallavi-rajhans/";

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
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
const TICK = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="3.4"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

// Router result keys -> [label, kind, href]
const P: Record<string, [string, string, string]> = {
  anx: ["Anxiety and panic", "Condition", "/psychiatry/anxiety/"],
  dep: ["Depression", "Condition", "/psychiatry/depression/"],
  ocd: ["OCD", "Condition", "/psychiatry/ocd/"],
  bip: ["Bipolar disorder", "Condition", "/psychiatry/bipolar-disorder/"],
  psy: ["Schizophrenia and psychosis", "Condition", "/psychiatry/psychosis/"],
  adhd: ["ADHD", "Condition, children and adults", "/psychiatry/adhd/"],
  aut: ["Autism assessment", "Condition", "/psychiatry/autism/"],
  ins: ["Sleep problems and insomnia", "Condition", "/psychiatry/insomnia/"],
  str: ["Stress and burnout", "Condition", "/psychiatry/stress-and-burnout/"],
  tra: ["Trauma, grief and PTSD", "Condition", "/psychiatry/trauma-and-ptsd/"],
  ass: [
    "Psychiatric assessment",
    "Service",
    "/psychiatry/psychiatric-assessment/",
  ],
  ther: [
    "Therapy and counselling",
    "Service",
    "/psychiatry/therapy-and-counselling/",
  ],
  med: ["Medicine review", "Service", "/psychiatry/medication-review/"],
  kid: [
    "Child and teen mental health",
    "Service",
    "/psychiatry/child-and-adolescent/",
  ],
  wom: [
    "Women's mental health",
    "Service",
    "/psychiatry/womens-mental-health/",
  ],
  add: ["Addiction and de-addiction", "Service", "/psychiatry/addiction/"],
  ml: ["Mind and lungs", "Both doctors", "/mind-and-lungs/"],
};
const F: Record<string, number>[] = [
  { anx: 3, str: 1, ther: 1 },
  { anx: 3, ml: 1 },
  { dep: 3, ther: 1 },
  { ins: 3, dep: 1 },
  { ocd: 3, ther: 1 },
  { bip: 3 },
  { psy: 3 },
  { adhd: 3 },
  { kid: 3, adhd: 1, aut: 1 },
  { tra: 3, ther: 1 },
  { str: 3, dep: 1 },
  { wom: 3, dep: 1 },
  { add: 3 },
  { med: 3 },
  { ml: 3, anx: 2 },
];

const CHIPS: [string, string][] = [
  ["0", "I worry all the time"],
  ["1", "Sudden waves of panic"],
  ["2", "I feel low or empty most days"],
  ["3", "I can't sleep, or sleep too much"],
  ["4", "Thoughts I can't stop, or checking again and again"],
  ["5", "Big highs and lows in mood"],
  ["6", "Hearing or seeing things others don't"],
  ["7", "Hard to focus or sit still"],
  ["8", "I'm worried about my child"],
  ["9", "Something happened I can't move past"],
  ["10", "Burnt out from work or caring"],
  ["11", "Since pregnancy or after my baby"],
  ["12", "Drinking, smoking or using more than I want"],
  ["13", "My medicines are not working well"],
  ["14", "Breathless or tight-chested when anxious"],
];

const SVCS: [string, string, string, string[], string][] = [
  // [href, title(html), text, tags, img]
  [
    "/psychiatry/psychiatric-assessment/",
    "assessment",
    "A full, unhurried conversation about what you are going through, your health and your life. You leave with a clear explanation and a plan.",
    ["30 to 40 min", "Adults and teens"],
    "/images/doctors/p-conv.jpg",
  ],
  [
    "/psychiatry/therapy-and-counselling/",
    "counselling",
    "Cognitive behavioural therapy (CBT) and supportive counselling, to change the thoughts and habits that keep you stuck.",
    ["45 to 50 min sessions", "CBT"],
    "/images/doctors/p-read.jpg",
  ],
  [
    "/psychiatry/medication-review/",
    "review",
    "Already on medicines, or unsure about them? We check what you take, side effects and doses, and adjust with you.",
    ["15 to 20 min follow-ups", "Second opinions"],
    "/images/scenes/b-desk.jpg",
  ],
  [
    "/psychiatry/child-and-adolescent/",
    "mental health",
    "Worry, mood, focus, school stress and behaviour, with parents involved at every step.",
    ["Children and families", "Parents welcome"],
    "/images/scenes/b-room.jpg",
  ],
  [
    "/psychiatry/womens-mental-health/",
    "mental health",
    "Care during pregnancy, after birth and around menopause, including advice on medicines while pregnant or breastfeeding.",
    ["Pregnancy", "After birth", "Menopause"],
    "/images/scenes/b-call.jpg",
  ],
  [
    "/psychiatry/addiction/",
    "de-addiction",
    "Help to cut down or stop alcohol, tobacco or other substances, without judgement, from a doctor trained at India's national addiction centre.",
    ["Alcohol", "Tobacco", "Other substances"],
    "/images/scenes/b-after.jpg",
  ],
];
const SV_T = [
  "Psychiatric",
  "Therapy and",
  "Medicine",
  "Child and teen",
  "Women's",
  "Addiction and",
];

export function PsychPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const D = document;
    const $ = (s: string, r: Element | Document = el) => r.querySelector(s);
    const $$ = (s: string, r: Element | Document = el) => [
      ...r.querySelectorAll(s),
    ];
    const offs: (() => void)[] = [];
    const on = (
      t: EventTarget,
      ev: string,
      f: EventListener,
      o?: AddEventListenerOptions,
    ) => {
      t.addEventListener(ev, f, o);
      offs.push(() => t.removeEventListener(ev, f));
    };
    const alive = { v: true };

    // reveal
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    $$(".rv,.rvg").forEach((x) => io.observe(x));
    offs.push(() => io.disconnect());

    // counters
    const co = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          co.unobserve(e.target);
          const t = e.target as HTMLElement,
            n = +(t.dataset.n ?? 0),
            s = t.dataset.s ?? "",
            t0 = performance.now();
          (function f(tm: number) {
            if (!alive.v) return;
            const k = Math.min(1, (tm - t0) / 1400),
              ex = 1 - Math.pow(1 - k, 3);
            t.textContent = String(Math.round(n * ex)) + s;
            if (k < 1) requestAnimationFrame(f);
          })(t0);
        }),
      { threshold: 0.6 },
    );
    $$("[data-n]").forEach((x) => {
      if (RM) {
        const t = x as HTMLElement;
        t.textContent = (t.dataset.n ?? "") + (t.dataset.s ?? "");
      } else co.observe(x);
    });
    offs.push(() => co.disconnect());

    // feelings router
    const sel: Record<string, 1> = {};
    const rb = $("#rpBody"),
      brain = $("#rpBrain");
    const empty = rb?.innerHTML ?? "";
    const arrow =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const render = () => {
      if (!rb) return;
      const sc: Record<string, number> = {},
        keys = Object.keys(sel);
      if (!keys.length) {
        rb.innerHTML = empty;
        return;
      }
      keys.forEach((k) => {
        const m = F[+k];
        for (const p in m) sc[p] = (sc[p] || 0) + m[p as keyof typeof m];
      });
      const list = Object.keys(sc)
          .sort((a, b) => sc[b] - sc[a])
          .slice(0, 4),
        mx = sc[list[0]];
      let h =
        "<h3>" +
        (list.length > 1 ? "Start with these" : "Start here") +
        '</h3><ul class="rp-list">';
      list.forEach((p, i) => {
        const both =
          p === "ml"
            ? '<span class="both"><img loading="lazy" src="' +
              PALLAVI +
              '" alt=""><img loading="lazy" src="' +
              ANISH +
              '" alt=""></span>'
            : "";
        h +=
          '<li style="animation-delay:' +
          i * 0.08 +
          's"><a href="' +
          P[p][2] +
          '"><span><b>' +
          P[p][0] +
          both +
          "</b><em>" +
          P[p][1] +
          '</em></span><span class="go">' +
          arrow +
          '</span><span class="bar"><i style="--w:' +
          (sc[p] / mx).toFixed(2) +
          ";animation-delay:" +
          (0.2 + i * 0.08) +
          's"></i></span></a></li>';
      });
      rb.innerHTML = h + "</ul>";
    };
    $$("#chips .fc").forEach((b) =>
      on(b, "click", () => {
        const onN = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(onN));
        const k = (b as HTMLElement).dataset.f ?? "";
        if (onN) sel[k] = 1;
        else delete sel[k];
        render();
      }),
    );
    if (brain && !RM) {
      brain.classList.add("off");
      const bo = new IntersectionObserver(
        (es) => {
          if (es[0].isIntersecting) {
            requestAnimationFrame(() => brain.classList.remove("off"));
            bo.disconnect();
          }
        },
        { threshold: 0.5 },
      );
      bo.observe(brain);
      offs.push(() => bo.disconnect());
    }

    // condition filter
    const fb = $$("#fl button"),
      tiles = $$(".cb .t");
    fb.forEach((b) =>
      on(b, "click", () => {
        fb.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        const g = (b as HTMLElement).dataset.g ?? "all";
        tiles.forEach((t) =>
          t.classList.toggle(
            "dim",
            g !== "all" &&
              (" " + (t as HTMLElement).dataset.g + " ").indexOf(
                " " + g + " ",
              ) < 0,
          ),
        );
      }),
    );

    // service hover preview
    const svp = $("#svp") as HTMLElement | null,
      svI = $("#svpI") as HTMLImageElement | null;
    let mx = 0,
      my = 0,
      cx = 0,
      cy = 0,
      rafP = 0;
    $$("#sv a").forEach((a) => {
      on(a, "mouseenter", () => {
        const im = a.querySelector(".th img") as HTMLImageElement | null;
        if (svI && im) svI.src = im.src;
        svp?.classList.add("on");
      });
      on(a, "mouseleave", () => svp?.classList.remove("on"));
    });
    on(
      D,
      "mousemove",
      (e) => {
        const me = e as MouseEvent;
        mx = me.clientX;
        my = me.clientY;
      },
      { passive: true },
    );
    if (svp)
      (function loop() {
        if (!alive.v) return;
        cx += (mx + 170 - cx) * 0.14;
        cy += (my - cy) * 0.14;
        svp.style.left = cx + "px";
        svp.style.top = cy + "px";
        rafP = requestAnimationFrame(loop);
      })();
    offs.push(() => cancelAnimationFrame(rafP));

    // recovery path
    const rc = $("#journey"),
      path = $("#rcPath") as SVGPathElement | null,
      sun = $("#rcSun"),
      rays = $("#rays"),
      dots = $("#rcDots"),
      steps = $$("#rcSteps li");
    const FRc = [0, 0.25, 0.48, 0.72, 1];
    let L = 0;
    const dEl: SVGCircleElement[] = [];
    if (path && dots) {
      L = path.getTotalLength();
      FRc.forEach((f) => {
        const pt = path.getPointAtLength(L * f);
        const c = D.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", String(pt.x));
        c.setAttribute("cy", String(pt.y));
        c.setAttribute("r", "11");
        c.setAttribute("class", "dt");
        dots.appendChild(c);
        dEl.push(c);
      });
      offs.push(() => dEl.forEach((c) => c.remove()));
    }

    const phImg = $("#phImg") as HTMLElement | null,
      phSun = $("#phSun") as HTMLElement | null,
      drImg = $("#drImg") as HTMLElement | null;
    let tick = false;
    const onScroll = () => {
      tick = false;
      const vh = innerHeight;
      if (!RM) {
        const y = scrollY;
        phImg?.style.setProperty("--iy", (-y * 0.08).toFixed(1) + "px");
        phSun?.style.setProperty("--sy", (-y * 0.12).toFixed(1) + "px");
        if (drImg) {
          const r = drImg.getBoundingClientRect();
          drImg.style.setProperty(
            "--iy",
            (-(r.top + r.height / 2 - vh / 2) * 0.08 - 30).toFixed(1) + "px",
          );
        }
      }
      if (!rc || !path) return;
      const rr = rc.getBoundingClientRect();
      const p = RM
        ? 1
        : Math.min(1, Math.max(0, (-rr.top / (rr.height - vh)) * 1.08));
      path.style.strokeDashoffset = String(1 - p);
      const e = 1 - Math.pow(1 - p, 2);
      sun?.setAttribute("cy", (560 - 250 * e).toFixed(1));
      rays?.setAttribute(
        "transform",
        "translate(1010 " + (560 - 250 * e).toFixed(1) + ")",
      );
      (rays as HTMLElement | null)?.style.setProperty(
        "--ro",
        Math.max(0, (p - 0.85) / 0.15).toFixed(2),
      );
      let cur = 0;
      FRc.forEach((f, i) => {
        const onN = p >= f - 0.015;
        dEl[i]?.classList.toggle("on", onN);
        steps[i]?.classList.toggle("on", onN);
        if (onN) cur = i;
      });
      steps.forEach((s, i) => s.classList.toggle("cur", i === cur));
    };
    on(
      window,
      "scroll",
      () => {
        if (!tick) {
          tick = true;
          requestAnimationFrame(onScroll);
        }
      },
      { passive: true },
    );
    on(window, "resize", onScroll);
    onScroll();

    return () => {
      alive.v = false;
      offs.forEach((f) => f());
      io.disconnect();
      co.disconnect();
    };
  }, []);

  return (
    <div className="dp dp-psych dp-dpx" ref={root}>
      {/* HERO */}
      <section className="ph">
        <div className="w">
          <div className="ph-g">
            <div className="rvg">
              <span className="eyebrow rv">Psychiatry at Hoping Horizons</span>
              <h1>
                <span className="ln">
                  <span>A calm place</span>
                </span>
                <span className="ln">
                  <span>to talk about</span>
                </span>
                <span className="ln">
                  <span>
                    your <span className="it">mind.</span>
                  </span>
                </span>
              </h1>
              <p className="answer rv d1">
                Psychiatry looks after how you think, feel and cope. At our East
                of Kailash clinic, <b>Dr. Pallavi Rajhans</b>, an AIIMS-trained
                psychiatrist, cares for adults and young people with worry, low
                mood, sleep problems and more, using{" "}
                <b>talking therapy, medicines when needed, or both.</b>
              </p>
              <div className="ph-acts rv d2">
                <Link className="btn b-amber" href={BOOK}>
                  Book with Dr. Pallavi <span className="ar">{ARR}</span>
                </Link>
                <a className="btn b-line" href="#router">
                  Not sure where to start?
                </a>
              </div>
              <div className="ph-cred rv d3">
                <span>MD Psychiatry, AIIMS New Delhi</span>
                <span>Former Senior Resident, AIIMS New Delhi</span>
                <span>CBT coursework, Beck Institute</span>
                <span>Perinatal Mental Health, NIMHANS</span>
              </div>
            </div>
            <div className="ph-art rv d1" id="phArt">
              <div className="ph-stage">
                <div className="ph-ring"></div>
                <div className="ph-sun" id="phSun"></div>
                <div className="ph-ground">
                  <i></i>
                  <i></i>
                </div>
                <div className="ph-arch">
                  <img
                    src="/images/doctors/p-port.jpg"
                    alt="Dr. Pallavi Rajhans, psychiatrist"
                    id="phImg"
                  />
                </div>
              </div>
              <div className="ph-card c1">
                <span className="ic">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="4" y="10" width="16" height="11" rx="3" />
                    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                  </svg>
                </span>
                <span>
                  <b>Private by law</b>Protected under the Mental Healthcare
                  Act, 2017
                </span>
              </div>
              <div className="ph-card c2">
                <img loading="lazy" src={PALLAVI} alt="" />
                <span>
                  <b>Over 10 years</b>in clinical and academic psychiatry
                </span>
              </div>
            </div>
          </div>
          <div className="ph-st rv">
            <div>
              <b data-n="60">0</b>
              <span>
                minutes, at most, for a first visit, so nothing is rushed
              </span>
            </div>
            <div>
              <b data-n="6">0</b>
              <span>days a week the clinic is open</span>
            </div>
            <div>
              <b data-n="16">0</b>
              <span>conditions and services, all under one roof</span>
            </div>
            <div>
              <b>14416</b>
              <span>
                Tele-MANAS, free and 24x7, if you need someone tonight
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ROUTER */}
      <section className="sec" id="router" style={{ paddingBottom: "40px" }}>
        <div className="w">
          <div className="rt">
            <div className="rv">
              <span className="eyebrow">Find your page</span>
              <h2 className="h2">
                Start with how it <span className="it">feels,</span> not a
                diagnosis.
              </h2>
              <p className="lede">
                Tap anything that sounds like you, or someone you care about. We
                will point you to the pages that may help.
              </p>
              <div className="chips" id="chips">
                {CHIPS.map(([f, label]) => (
                  <button
                    key={f}
                    className={["fc", f === "14" ? "lung" : ""]
                      .join(" ")
                      .trim()}
                    type="button"
                    aria-pressed="false"
                    data-f={f}
                  >
                    <i>{TICK}</i>
                    {label}
                  </button>
                ))}
              </div>
              <p className="rt-note">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <rect x="4" y="10" width="16" height="11" rx="3" />
                  <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                </svg>
                Nothing you tap is saved or sent.
              </p>
            </div>
            <div className="rp rv d1" aria-live="polite">
              <small>Pages that may help</small>
              <div id="rpBody">
                <div className="rp-empty">
                  <svg viewBox="0 0 240 200">
                    <use
                      href="#sy-brain"
                      className="ill"
                      id="rpBrain"
                      style={{ "--sw": "5" } as React.CSSProperties}
                    />
                  </svg>
                  <p>
                    Pick one or more feelings on the left.
                    <br />
                    There are no wrong answers.
                  </p>
                </div>
              </div>
              <p className="rp-foot">
                Still not sure? A <a href="#services">psychiatric assessment</a>{" "}
                looks at the whole picture, so you do not need to know the name
                for it first.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CONDITIONS */}
      <section className="sec" id="conditions">
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Conditions we see</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Ten things people</span>
                </span>
                <span className="ln">
                  <span>
                    come to us <span className="it">for.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Each page explains what it feels like, what happens at a visit and
              what can help, written and checked by Dr. Pallavi.
            </p>
          </div>
          <div
            className="fl rv"
            id="fl"
            role="group"
            aria-label="Filter conditions"
          >
            <button type="button" aria-pressed="true" data-g="all">
              All
            </button>
            <button type="button" aria-pressed="false" data-g="worry">
              Worry and fear
            </button>
            <button type="button" aria-pressed="false" data-g="mood">
              Mood
            </button>
            <button type="button" aria-pressed="false" data-g="sleep">
              Sleep and stress
            </button>
            <button type="button" aria-pressed="false" data-g="young">
              Children and teens
            </button>
            <button type="button" aria-pressed="false" data-g="complex">
              Longer-term care
            </button>
          </div>
          <div className="cb">
            <Link
              className="t big ph rv"
              href="/psychiatry/anxiety/"
              data-g="worry young"
            >
              <img loading="lazy" src="/images/scenes/b-breathe.jpg" alt="" />
              <span className="more">{ARR}</span>
              <div className="card">
                <span className="tag">Most asked about</span>
                <h3>Anxiety and panic</h3>
                <p>
                  Worry that will not switch off, or sudden waves of fear with a
                  racing heart.
                </p>
              </div>
            </Link>
            <Link
              className="t rv d1"
              href="/psychiatry/depression/"
              data-g="mood young"
            >
              <span className="ico">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 22a10 10 0 0 1 19-4 7 7 0 1 1 1 14H15a8 8 0 0 1-1-10z" />
                  <path d="M17 38l-2 5M25 38l-2 5M33 38l-2 5" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Depression</h3>
                <p>
                  Low mood, lost interest and tiredness that last for weeks.
                </p>
              </div>
            </Link>
            <Link
              className="t rv d2"
              href="/psychiatry/ocd/"
              data-g="worry young"
            >
              <span className="ico">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M24 8a16 16 0 1 1-15.2 11" />
                  <path d="M8 10v9h9" />
                  <circle cx="24" cy="24" r="5" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>OCD</h3>
                <p>Unwanted thoughts and urges to check, clean or repeat.</p>
              </div>
            </Link>
            <Link
              className="t rv d1"
              href="/psychiatry/bipolar-disorder/"
              data-g="mood complex"
            >
              <span className="ico">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 24c5 0 6-14 11-14s6 28 11 28 6-14 11-14h7" />
                  <circle cx="15" cy="10" r="2.5" />
                  <circle cx="26" cy="38" r="2.5" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Bipolar disorder</h3>
                <p>Periods of very high and very low mood.</p>
              </div>
            </Link>
            <Link
              className="t rv d2"
              href="/psychiatry/psychosis/"
              data-g="complex"
            >
              <span className="ico">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="24" cy="24" r="6" />
                  <path d="M4 24s7-12 20-12 20 12 20 12-7 12-20 12S4 24 4 24z" />
                  <path d="M24 4v4M24 40v4" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Schizophrenia and psychosis</h3>
                <p>Hearing, seeing or believing things others do not.</p>
              </div>
            </Link>
            <Link
              className="t wide ph rv"
              href="/psychiatry/insomnia/"
              data-g="sleep"
            >
              <img loading="lazy" src="/images/scenes/b-sleep.jpg" alt="" />
              <span className="more">{ARR}</span>
              <div className="card">
                <h3>Sleep problems and insomnia</h3>
                <p>Trouble falling or staying asleep, or waking unrested.</p>
              </div>
            </Link>
            <Link className="t rv d1" href="/psychiatry/adhd/" data-g="young">
              <span className="ico">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M8 34c4-12 8 4 12-8s8 10 12-2 6 4 8 2" />
                  <circle cx="24" cy="12" r="4" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <span className="tag">Children and adults</span>
                <h3>ADHD</h3>
                <p>Focus, restlessness and acting before thinking.</p>
              </div>
            </Link>
            <Link className="t rv d2" href="/psychiatry/autism/" data-g="young">
              <span className="ico">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M10 18h10v-6a4 4 0 1 1 8 0v6h10v10h-4a4 4 0 1 0 0 8h4v6H10z" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Autism assessment</h3>
                <p>Understanding how someone thinks, plays and connects.</p>
              </div>
            </Link>
            <Link
              className="t wide ph rv"
              href="/psychiatry/stress-and-burnout/"
              data-g="sleep mood"
            >
              <img loading="lazy" src="/images/scenes/b-journal.jpg" alt="" />
              <span className="more">{ARR}</span>
              <div className="card">
                <h3>Stress and burnout</h3>
                <p>Running on empty from work, study or caring for someone.</p>
              </div>
            </Link>
            <Link
              className="t rv d1"
              href="/psychiatry/trauma-and-ptsd/"
              data-g="worry mood sleep"
            >
              <span className="ico">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M24 42c-9-6-16-12-16-21a8 8 0 0 1 16-3 8 8 0 0 1 16 3c0 9-7 15-16 21z" />
                  <path d="M24 18l-4 8h8l-4 8" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Trauma, grief and PTSD</h3>
                <p>When a loss or a frightening event will not settle.</p>
              </div>
            </Link>
            <Link
              className="t night rv d2"
              href="/mind-and-lungs/"
              data-g="worry"
            >
              <span className="duo">
                <img loading="lazy" src={PALLAVI} alt="" />
                <img loading="lazy" src={ANISH} alt="" />
              </span>
              <span className="more">{ARR}</span>
              <div>
                <span className="tag">Both doctors</span>
                <h3>Mind and lungs</h3>
                <p>Breathless and anxious? It may be both.</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="sec" id="services" style={{ paddingTop: "20px" }}>
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">How we help</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>
                    Six ways to <span className="it">feel</span>
                  </span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">better.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Most people start with an assessment. From there, your plan might
              use one of these, or a few together.
            </p>
          </div>
          <ul className="sv" id="sv">
            {SVCS.map(([href, ital, text, tags, img], i) => (
              <li className="rv" key={href}>
                <Link href={href}>
                  <span className="n">{"0" + (i + 1)}</span>
                  <h3>
                    {SV_T[i]} <span className="it">{ital}</span>
                  </h3>
                  <div className="pc">
                    <p>{text}</p>
                    <div className="tags">
                      {tags.map((t) => (
                        <span key={t}>
                          {t === "Ages ?" ? <>Children and families</> : t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <span className="go">{ARR}</span>
                  <span className="th">
                    <img loading="lazy" src={img} alt="" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="svp" id="svp" aria-hidden="true">
          <img loading="lazy" alt="" id="svpI" />
        </div>
      </section>

      {/* RECOVERY STORY */}
      <section className="rc" id="journey">
        <div className="rc-pin">
          <div className="w">
            <div className="rc-top">
              <div>
                <span className="eyebrow">What getting better looks like</span>
                <h2 className="h2">
                  Recovery is rarely a{" "}
                  <span className="it">straight line.</span>
                </h2>
              </div>
              <p>
                Good weeks and hard weeks are both part of it. We plan for the
                dips, so a bad day never means starting over.
              </p>
            </div>
            <svg className="rc-svg" viewBox="0 0 1200 470" aria-hidden="true">
              <defs>
                <clipPath id="sky">
                  <rect x="0" y="0" width="1200" height="420" />
                </clipPath>
              </defs>
              <g clipPath="url(#sky)">
                <g id="rays" transform="translate(1010 0)">
                  <path
                    className="ray"
                    d="M0 -130v-34M92 -92l24 -24M-92 -92l-24 -24M130 0h34M-130 0h-34"
                  />
                </g>
                <circle className="sun" id="rcSun" cx="1010" cy="560" r="96" />
              </g>
              <line className="hz" x1="0" y1="420" x2="1200" y2="420" />
              <path
                className="ghost"
                d="M60 390 C150 390 200 290 330 290 S480 350 560 344 S700 226 800 220 S990 150 1130 120"
              />
              <path
                className="pth"
                id="rcPath"
                pathLength={1}
                d="M60 390 C150 390 200 290 330 290 S480 350 560 344 S700 226 800 220 S990 150 1130 120"
              />
              <g id="rcDots"></g>
            </svg>
            <ol className="rc-steps" id="rcSteps">
              <li>
                <b>
                  <span>01</span>First visit
                </b>
                <p>You talk, we listen. 30 to 40 minutes, at your pace.</p>
              </li>
              <li>
                <b>
                  <span>02</span>A plan you understand
                </b>
                <p>Therapy, medicine, both, or simple skills first.</p>
              </li>
              <li>
                <b>
                  <span>03</span>A harder week
                </b>
                <p>
                  Setbacks are common and expected. We work through them
                  together.
                </p>
              </li>
              <li>
                <b>
                  <span>04</span>Review and adjust
                </b>
                <p>
                  Short follow-ups to keep what works and change what does not.
                </p>
              </li>
              <li>
                <b>
                  <span>05</span>More good days
                </b>
                <p>Visits space out as life feels like yours again.</p>
              </li>
            </ol>
            <p className="rc-note">
              An illustration of a typical path, not a prediction.
            </p>
          </div>
        </div>
      </section>

      {/* DOCTOR */}
      <section className="sec" id="doctor">
        <div className="w dr">
          <div className="dr-img rv">
            <div className="arch">
              <img
                loading="lazy"
                src="/images/doctors/p-online.jpg"
                alt="Dr. Pallavi Rajhans at her desk"
                id="drImg"
              />
            </div>
            <div className="yrs">
              <span>
                <b data-n="10" data-s="+">
                  0
                </b>
                years in psychiatry
              </span>
            </div>
          </div>
          <div className="rvg">
            <span className="eyebrow rv">Your psychiatrist</span>
            <h2 className="h2">
              <span className="ln">
                <span>Dr. Pallavi</span>
              </span>
              <span className="ln">
                <span>
                  <span className="it">Rajhans</span>
                </span>
              </span>
            </h2>
            <p className="lede rv d1">
              Founder of Hoping Horizons. Trained at AIIMS, with a special
              interest in women’s mental health and in care that treats you as a
              whole person, not a list of symptoms.
            </p>
            <ul className="tl rv d2">
              <li>
                <b>MD Psychiatry</b>, All India Institute of Medical Sciences
                (AIIMS), New Delhi
              </li>
              <li>
                <small>2019 to 2022</small>
                <b>Senior Resident</b>, Department of Psychiatry, AIIMS, New
                Delhi
              </li>
              <li>
                <b>Visiting Specialist</b>, Psychiatry, IIT Delhi Hospital, 2022
                to 2024
              </li>
              <li>
                <b>Senior Visiting Consultant</b>, SAMA Hospital, Siri Fort Road
              </li>
              <li>
                Professional coursework in <b>Cognitive Behaviour Therapy</b>,
                Beck Institute, Philadelphia, 2024
              </li>
              <li>
                Has worked with <b>Tamana NGO</b> and the{" "}
                <b>Aga Khan Foundation</b>
              </li>
            </ul>
            <div className="dr-acts rv d3">
              <Link className="btn b-amber" href={BOOK}>
                Book with Dr. Pallavi <span className="ar">{ARR}</span>
              </Link>
              <Link className="btn b-line" href={PROFILE}>
                Full profile
              </Link>
            </div>
          </div>
        </div>
        <div className="w">
          <div className="tstrip rv">
            <span className="tstrip-h">Your care team</span>
            <Link className="tstrip-p" href={PROFILE}>
              <img loading="lazy" src={PALLAVI} alt="" />
              <span>
                <b>Dr. Pallavi</b>
                <small>Psychiatrist</small>
              </span>
            </Link>
            <Link className="tstrip-p" href="/doctors/#psychologists">
              <img
                loading="lazy"
                src="/images/team/khushi-dua-square.jpg"
                alt=""
              />
              <span>
                <b>Khushi Dua</b>
                <small>Clinical Psychologist</small>
                <small>{siteConfig.psychologists.khushi.credentialLine}</small>
              </span>
            </Link>
            <Link className="tstrip-p" href="/doctors/#psychologists">
              <img
                loading="lazy"
                src="/images/team/avleen-kaur-square.jpg"
                alt=""
              />
              <span>
                <b>Avleen Kaur</b>
                <small>Clinical Psychologist Associate</small>
              </span>
            </Link>
            <Link className="tstrip-go" href="/doctors/#psychologists">
              Meet the team {ARR}
            </Link>
          </div>
        </div>
      </section>

      {/* PROMISES */}
      <section className="sec" id="promise" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Safe to say it here</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Asking for help is a</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">brave</span> first step.
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Many people wait years before they talk to someone. These are the
              things we promise when you do.
            </p>
          </div>
          <div className="pr">
            <div className="rv">
              <svg
                viewBox="0 0 56 56"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="12" y="24" width="32" height="24" rx="6" />
                <path d="M19 24v-6a9 9 0 0 1 18 0v6" />
                <circle cx="28" cy="35" r="3" />
                <path d="M28 38v4" />
              </svg>
              <h3>What you say stays here</h3>
              <p>
                Your records and conversations are confidential. The Mental
                Healthcare Act, 2017 protects that right.
              </p>
            </div>
            <div className="rv d1">
              <svg
                viewBox="0 0 56 56"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M10 40c4-10 10-14 18-14s14 4 18 14" />
                <circle cx="28" cy="16" r="7" />
                <path d="M6 48h44" />
              </svg>
              <h3>Your story first, labels later</h3>
              <p>
                We start by listening. A diagnosis, if you need one, comes when
                it actually helps you.
              </p>
            </div>
            <div className="rv d2">
              <svg
                viewBox="0 0 56 56"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 30l9 9 19-21" />
                <rect x="6" y="6" width="44" height="44" rx="12" />
              </svg>
              <h3>You decide</h3>
              <p>
                Every option is explained, including side effects and how long
                it may take. Nothing starts without your yes.
              </p>
            </div>
            <div className="rv d3">
              <svg
                viewBox="0 0 56 56"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="19" cy="18" r="6" />
                <circle cx="38" cy="22" r="5" />
                <path d="M8 44c1-8 5-13 11-13s10 5 11 13" />
                <path d="M31 44c1-6 3-10 7-10s7 4 8 10" />
              </svg>
              <h3>Family, only if you want</h3>
              <p>
                Adults choose who is involved. For under-18s, a parent or
                guardian is part of care.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* URGENT */}
      <section className="sec" style={{ padding: "0 0 110px" }}>
        <div className="w">
          <div className="urgent rv">
            <div>
              <h2>When to get help now</h2>
              <ul>
                <li>Thoughts of harming yourself or ending your life</li>
                <li>
                  Someone is at risk of harming others, or is very confused or
                  unsafe
                </li>
                <li>Chest pain, fainting or sudden severe breathlessness</li>
              </ul>
              <p
                style={{
                  marginTop: "12px",
                  color: "#5B1C1C",
                  fontSize: "14px",
                }}
              >
                We are an outpatient clinic and cannot offer crisis care. Please
                call one of these numbers.
              </p>
            </div>
            <div className="nums">
              <a href="tel:112">
                <b>112</b>
                <span>Emergency</span>
              </a>
              <a href="tel:108">
                <b>108</b>
                <span>Ambulance</span>
              </a>
              <a href="tel:14416">
                <b>14416</b>
                <span>Tele-MANAS, free, 24x7</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec" id="faq" style={{ paddingTop: "0" }}>
        <div className="w fq">
          <h2 className="h2 rv">
            Before you <span className="it">book</span>
          </h2>
          <div className="rv d1">
            <details open>
              <summary>
                What is the difference between a psychiatrist and a
                psychologist?<i></i>
              </summary>
              <p>
                A psychiatrist is a medical doctor who can diagnose, prescribe
                medicines and offer therapy. A psychologist offers therapy and
                testing but does not prescribe. I am a psychiatrist, and I have
                pursued additional professional coursework in CBT through the
                Beck Institute, Philadelphia, so both kinds of help are
                available in one place.
              </p>
            </details>
            <details>
              <summary>
                Do I need a referral?<i></i>
              </summary>
              <p>No. You can book directly by phone, WhatsApp or online.</p>
            </details>
            <details>
              <summary>
                Will I have to take medicine?<i></i>
              </summary>
              <p>
                Not necessarily. Many people do well with therapy and simple
                skills alone. If medicine could help, I will explain why, what
                to expect and for how long, and you decide together.
              </p>
            </details>
            <details>
              <summary>
                Can a family member come with me?<i></i>
              </summary>
              <p>
                Yes, if you would like them to. Part of the visit may be just
                you and the doctor, so you can speak freely.
              </p>
            </details>
            <details>
              <summary>
                Do you see children and teenagers?<i></i>
              </summary>
              <p>
                Yes, through our child and teen mental health service, with
                parents involved. She sees children, teenagers and adults.
              </p>
            </details>
            <details>
              <summary>
                Can I see Dr. Pallavi online?<i></i>
              </summary>
              <p>
                Follow-ups can often happen by video. We prefer a first visit in
                person when possible.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="sec" id="book" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="cta rv">
            <h2>
              Talking is the <span className="it">first step.</span> We are
              ready to listen.
            </h2>
            <div>
              <p>Call, WhatsApp or book online. {ctaHours()}</p>
              <div className="acts">
                <Link className="btn b-amber" href={BOOK}>
                  Book with Dr. Pallavi <span className="ar">{ARR}</span>
                </Link>
                <a className="btn b-line" href={`tel:${siteConfig.phone.e164}`}>
                  Call {siteConfig.phone.display}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
