"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { hoursSentence } from "@/lib/hours";
import { siteConfig } from "@/lib/site-config";

// Pulmonology hub page.

const BOOK = "/book/";
const ANISH = "/images/doctors/avatar-anish.jpg";
const PALLAVI = "/images/clinic/dr-pallavi-headshot-square.jpg";
const PROFILE = "/doctors/dr-anish-kumar/";
const ML = "/mind-and-lungs/";
const QUIT = "/quit-smoking/";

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
  ast: ["Asthma", "Condition", "/pulmonology/asthma/"],
  copd: ["COPD", "Condition", "/pulmonology/copd/"],
  cough: ["Chronic cough", "Condition", "/pulmonology/chronic-cough/"],
  tb: ["Tuberculosis (TB)", "Condition", "/pulmonology/tuberculosis/"],
  ild: [
    "Interstitial lung disease",
    "Condition",
    "/pulmonology/interstitial-lung-disease/",
  ],
  osa: ["Sleep apnoea and snoring", "Condition", "/pulmonology/sleep-apnoea/"],
  inf: [
    "Pneumonia and chest infections",
    "Condition",
    "/pulmonology/chest-infections/",
  ],
  ple: ["Fluid around the lung", "Condition", "/pulmonology/pleural-effusion/"],
  all: ["Breathing allergies", "Condition", "/pulmonology/allergies/"],
  la: ["Lung assessment", "Service", "/pulmonology/lung-assessment/"],
  bt: ["Breathing tests", "Service", "/pulmonology/breathing-tests/"],
  ss: ["Sleep study", "Service", "/pulmonology/sleep-study/"],
  pr: ["Bronchoscopy and procedures", "Service", "/pulmonology/procedures/"],
  inh: [
    "Inhaler and medicine review",
    "Service",
    "/pulmonology/inhaler-and-medicine-review/",
  ],
  qs: ["Quit smoking", "Both doctors", QUIT],
  ml: ["Mind and lungs", "Both doctors", ML],
};
const F: Record<string, number>[] = [
  { cough: 3, tb: 1, ast: 1 },
  { ast: 3, copd: 1, bt: 1 },
  { copd: 2, ast: 2, ild: 1, bt: 1, ml: 1 },
  { osa: 3, ss: 2 },
  { osa: 2, ss: 1 },
  { tb: 3, inf: 1 },
  { inf: 3, pr: 1 },
  { all: 3, ast: 1 },
  { copd: 2, qs: 3, bt: 1 },
  { ild: 2, ple: 2, pr: 1, la: 1 },
  { inh: 3, ast: 1 },
  { ml: 3, ast: 1 },
];

const CHIPS: [string, string][] = [
  ["0", "A cough for more than 3 weeks"],
  ["1", "Wheezing or a whistling chest"],
  ["2", "Breathless on stairs or walking"],
  ["3", "Loud snoring, or I stop breathing in sleep"],
  ["4", "Tired all day even after sleeping"],
  ["5", "Fever, weight loss or night sweats with a cough"],
  ["6", "Chest infections that keep coming back"],
  ["7", "Sneezing, blocked nose, worse with dust or season"],
  ["8", "I smoke, or used to"],
  ["9", "A scan or X-ray showed something"],
  ["10", "My inhaler does not seem to help"],
  ["11", "Breathless and anxious at the same time"],
];

const RES: [string, string][] = [
  [
    "Grade 0: usually expected",
    "Getting out of breath with hard exercise is normal for most people. If it is new or getting worse, mention it at your next check-up.",
  ],
  [
    "Grade 1: worth a mention",
    "Mild breathlessness, but worth checking if you smoke, have a cough or it is getting worse over time.",
  ],
  [
    "Grade 2: worth a lung check",
    "Breathlessness at your own pace on flat ground is not something to live with. A lung assessment can find the cause.",
  ],
  [
    "Grade 3: please get it checked",
    "This level of breathlessness deserves a proper lung assessment soon, with breathing tests if needed.",
  ],
  [
    "Grade 4: please get it checked soon",
    "Breathlessness at rest or when dressing needs a doctor soon. If it came on suddenly, call 112 or 108.",
  ],
];

const cl = (v: number) => Math.max(0, Math.min(1, v));
const sm = (v: number) => {
  v = cl(v);
  return v * v * (3 - 2 * v);
};

export function PulmPage() {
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

    // line draws
    const drawObs = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting) {
          const u = es[0].target;
          setTimeout(() => u.classList.remove("off"), 200);
          drawObs.unobserve(u);
        }
      },
      { threshold: 0.3 },
    );
    ["#heroLungs", "#rpLungs"].forEach((id) => {
      const u = $(id);
      if (!u) return;
      if (RM) return;
      u.classList.add("off");
      drawObs.observe(u);
    });
    offs.push(() => drawObs.disconnect());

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
            t.textContent = String(Math.round(n * ex)) + (k >= 1 ? s : "");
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

    // symptom router
    const sel: Record<string, 1> = {};
    const rb = $("#rpBody");
    const empty = rb?.innerHTML ?? "";
    const arrow =
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    const render = () => {
      if (!rb) return;
      const keys = Object.keys(sel);
      if (!keys.length) {
        rb.innerHTML = empty;
        return;
      }
      if (sel[12]) {
        rb.innerHTML =
          '<h3 style="color:#7A1616">Please get help now</h3><p style="color:#5B1C1C;font-size:15.5px;line-height:24px">Coughing up blood or sudden severe breathlessness needs urgent care. Do not wait for a clinic visit.</p><ul class="rp-list"><li><a href="tel:112" style="background:#FDECEC"><span><b style="color:#C62828">Call 112</b><em>Emergency</em></span><span class="go" style="background:#C62828">' +
          arrow +
          '</span></a></li><li style="animation-delay:.08s"><a href="tel:108" style="background:#FDECEC"><span><b style="color:#C62828">Call 108</b><em>Ambulance</em></span><span class="go" style="background:#C62828">' +
          arrow +
          "</span></a></li></ul>";
        return;
      }
      const sc: Record<string, number> = {};
      keys.forEach((k) => {
        const m = F[+k];
        for (const p in m) sc[p] = (sc[p] || 0) + m[p];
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
          p === "ml" || p === "qs"
            ? '<span class="both"><img loading="lazy" src="' +
              ANISH +
              '" alt=""><img loading="lazy" src="' +
              PALLAVI +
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
    let mx2 = 0,
      my2 = 0,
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
        mx2 = me.clientX;
        my2 = me.clientY;
      },
      { passive: true },
    );
    if (svp)
      (function loop() {
        if (!alive.v) return;
        cx += (mx2 + 170 - cx) * 0.14;
        cy += (my2 - cy) * 0.14;
        svp.style.left = cx + "px";
        svp.style.top = cy + "px";
        rafP = requestAnimationFrame(loop);
      })();
    offs.push(() => cancelAnimationFrame(rafP));

    // breathlessness ladder
    const lo = $$("#ldOpts button"),
      who = $("#ldWho") as HTMLElement | null,
      walk = $("#ldWalk") as SVGPathElement | null,
      puff = $("#ldPuff") as HTMLElement | null,
      lT = $("#ldT"),
      lP = $("#ldP"),
      lB = $("#ldB") as HTMLElement | null;
    lo.forEach((b) =>
      on(b, "click", () => {
        lo.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
        const v = +((b as HTMLElement).dataset.v ?? 0),
          x = +((b as HTMLElement).dataset.x ?? 0);
        if (who) who.style.left = x + "%";
        walk?.style.setProperty("stroke-dashoffset", (1 - x / 100).toFixed(3));
        if (puff) puff.style.display = v >= 2 ? "flex" : "none";
        if (lT) lT.textContent = RES[v][0];
        if (lP) lP.textContent = RES[v][1];
        if (lB) lB.style.display = v >= 1 ? "inline-flex" : "none";
      }),
    );
    if (puff) puff.style.display = "none";

    // airway story
    const aw = $("#airway"),
      mus = $("#awMus"),
      lin = $("#awLin"),
      lum = $("#awLum"),
      muc = $("#awMuc") as SVGGElement | null,
      air = $("#awAir"),
      pct = $("#awPct"),
      meter = $("#awM") as HTMLElement | null,
      ast = $$("#awSteps > div"),
      bars = [$("#awB0"), $("#awB1"), $("#awB2")] as (HTMLElement | null)[];
    const dots: { el: SVGCircleElement; a: number; d: number; s: number }[] =
      [];
    if (air) {
      for (let i = 0; i < 14; i++) {
        const c = D.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("r", "4");
        air.appendChild(c);
        dots.push({
          el: c,
          a: Math.random() * 6.28,
          d: Math.random(),
          s: 0.4 + Math.random() * 0.6,
        });
      }
      offs.push(() => dots.forEach((d) => d.el.remove()));
    }
    const R0 = 138;
    let f = 0,
      curStage = -1,
      rafAir = 0;
    (function airLoop() {
      if (!alive.v) return;
      const r = +(lum?.getAttribute("r") ?? R0);
      dots.forEach((d) => {
        d.d += 0.004 * d.s * (1 - 0.75 * f);
        if (d.d > 1) d.d = 0;
        const rr = (r - 12) * Math.sqrt(d.d),
          x = 260 + Math.cos(d.a) * rr,
          y = 260 + Math.sin(d.a) * rr;
        d.el.setAttribute("cx", x.toFixed(1));
        d.el.setAttribute("cy", y.toFixed(1));
        d.el.setAttribute("opacity", (1 - d.d).toFixed(2));
      });
      if (!RM) rafAir = requestAnimationFrame(airLoop);
    })();
    offs.push(() => cancelAnimationFrame(rafAir));

    // scroll: parallax + airway morph
    const phImg = $("#phImg") as HTMLElement | null,
      drImg = $("#drImg") as HTMLElement | null;
    let tick = false;
    const onScroll = () => {
      tick = false;
      const y = scrollY,
        vh = innerHeight;
      if (!RM) {
        phImg?.style.setProperty("--iy", (-y * 0.08).toFixed(1) + "px");
        if (drImg) {
          const r = drImg.getBoundingClientRect();
          drImg.style.setProperty(
            "--iy",
            (-(r.top + r.height / 2 - vh / 2) * 0.08 - 30).toFixed(1) + "px",
          );
        }
      }
      if (!aw) return;
      const ar = aw.getBoundingClientRect();
      const p = RM ? 0.5 : cl(-ar.top / (ar.height - vh));
      f = sm((p - 0.18) / 0.22) - 0.86 * sm((p - 0.6) / 0.22);
      mus?.setAttribute("r", (178 - 26 * f).toFixed(1));
      mus?.setAttribute("stroke-width", (12 + 8 * f).toFixed(1));
      lin?.setAttribute("r", (166 - 22 * f).toFixed(1));
      const lr = R0 - 84 * f;
      lum?.setAttribute("r", lr.toFixed(1));
      muc?.setAttribute("opacity", cl(f * 1.4 - 0.2).toFixed(2));
      const op = Math.round(((lr * lr) / (R0 * R0)) * 100);
      if (pct) pct.textContent = op + "%";
      if (meter)
        meter.style.transform = "scaleX(" + (op / 100).toFixed(3) + ")";
      const st = p < 0.36 ? 0 : p < 0.7 ? 1 : 2;
      if (st !== curStage) {
        curStage = st;
        ast.forEach((d, i) => d.classList.toggle("on", i === st));
      }
      bars.forEach((b, i) =>
        b?.style.setProperty("--f", cl((p - i / 3) * 3).toFixed(3)),
      );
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
      offs.forEach((f2) => f2());
      io.disconnect();
      co.disconnect();
    };
  }, []);

  return (
    <div className="dp dp-pulm dp-dpx" ref={root}>
      {/* HERO */}
      <section className="ph">
        <div className="w">
          <div className="ph-g">
            <div className="rvg">
              <span className="eyebrow rv">Pulmonology at Hoping Horizons</span>
              <h1>
                <span className="ln">
                  <span>Every breath</span>
                </span>
                <span className="ln">
                  <span>should feel</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">easy.</span>
                  </span>
                </span>
              </h1>
              <p className="answer rv d1">
                Pulmonology is the care of your lungs and breathing. At our East
                of Kailash clinic, <b>Dr. Anish Kumar</b>, a chest physician
                trained at the National Institute of Tuberculosis and
                Respiratory Diseases, treats{" "}
                <b>
                  asthma, COPD, a cough that will not go, TB, snoring and sleep
                  apnoea,
                </b>{" "}
                and more.
              </p>
              <div className="ph-acts rv d2">
                <Link className="btn b-amber" href={BOOK}>
                  Book with Dr. Anish <span className="ar">{ARR}</span>
                </Link>
                <a className="btn b-line" href="#router">
                  Not sure where to start?
                </a>
              </div>
              <div className="ph-cred rv d3">
                <span>DNB Respiratory Medicine, NITRD Delhi</span>
                <span>Former Senior Resident, NITRD</span>
                <span>Bronchoscopy and pleuroscopy</span>
              </div>
            </div>
            <div className="ph-art rv d1">
              <div className="pl-stage">
                <div className="pl-disc"></div>
                <div className="pl-lungs" aria-hidden="true">
                  <svg viewBox="-20 -10 280 240">
                    <use
                      href="#sy-lungs"
                      className="ill"
                      id="heroLungs"
                      style={
                        {
                          "--sw": "3.4",
                          "--airw": "2.6",
                        } as React.CSSProperties
                      }
                    />
                  </svg>
                </div>
                <div className="ph-arch">
                  <img
                    src="/images/doctors/a-port.jpg"
                    alt="Dr. Anish Kumar, pulmonologist"
                    id="phImg"
                  />
                </div>
                <div className="pl-pace">
                  <i></i>Breathe with the circle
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
                    <path d="M12 3v7" />
                    <path d="M9 8C6 7 3 11 3 16c0 3 2 5 4 4 2 0 3-2 3-4V9" />
                    <path d="M15 8c3-1 6 3 6 8 0 3-2 5-4 4-2 0-3-2-3-4V9" />
                  </svg>
                </span>
                <span>
                  <b>Lungs and mind</b>A psychiatrist in the same clinic
                </span>
              </div>
              <div className="ph-card c2">
                <img loading="lazy" src={ANISH} alt="" />
                <span>
                  <b>Over 11 years</b>in respiratory medicine
                </span>
              </div>
            </div>
          </div>
          <div className="ph-st rv">
            <div>
              <b data-n="11" data-s="+">
                0
              </b>
              <span>years treating lungs and breathing</span>
            </div>
            <div>
              <b data-n="9">0</b>
              <span>lung conditions explained, from asthma to TB</span>
            </div>
            <div>
              <b data-n="6">0</b>
              <span>days a week the clinic is open</span>
            </div>
            <div>
              <b>108</b>
              <span>
                for an ambulance if breathing suddenly becomes very hard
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
                What is your breathing <span className="it">telling you?</span>
              </h2>
              <p className="lede">
                Tap what you have noticed. We will point you to the pages that
                explain it, and the visit that can check it.
              </p>
              <div className="chips" id="chips">
                {CHIPS.map(([f2, label]) => (
                  <button
                    key={f2}
                    className="fc"
                    type="button"
                    aria-pressed="false"
                    data-f={f2}
                  >
                    <i>{TICK}</i>
                    {label}
                  </button>
                ))}
                <button
                  className="fc lung"
                  type="button"
                  aria-pressed="false"
                  data-f="12"
                  style={{ boxShadow: "inset 0 0 0 1.5px #F2B8B8" }}
                >
                  <i>{TICK}</i>Coughing blood, or sudden severe breathlessness
                </button>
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
                  <svg viewBox="-10 -10 260 240">
                    <use
                      href="#sy-lungs"
                      className="ill"
                      id="rpLungs"
                      style={
                        { "--sw": "5", "--airw": "4" } as React.CSSProperties
                      }
                    />
                  </svg>
                  <p>
                    Pick one or more things you have noticed.
                    <br />
                    There are no wrong answers.
                  </p>
                </div>
              </div>
              <p className="rp-foot">
                Still not sure? A <a href="#services">lung assessment</a> starts
                with your story and a careful examination, then only the tests
                you need.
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
              <span className="eyebrow rv">Conditions we treat</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>From a stubborn cough</span>
                </span>
                <span className="ln">
                  <span>
                    to <span className="it">sleepless snoring.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Each page explains the signs, the tests that may help and how it
              is treated, written and checked by Dr. Anish.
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
            <button type="button" aria-pressed="false" data-g="air">
              Airways
            </button>
            <button type="button" aria-pressed="false" data-g="inf">
              Infections
            </button>
            <button type="button" aria-pressed="false" data-g="deep">
              Lung tissue and lining
            </button>
            <button type="button" aria-pressed="false" data-g="sleep">
              Sleep
            </button>
          </div>
          <div className="cb">
            <Link
              className="t big ph rv"
              href="/pulmonology/asthma/"
              data-g="air"
            >
              <img loading="lazy" src="/images/scenes/b-spacer.jpg" alt="" />
              <span className="more">{ARR}</span>
              <div className="card">
                <span className="tag">Most asked about</span>
                <h3>Asthma</h3>
                <p>
                  Wheeze, chest tightness and a night-time cough that comes and
                  goes. Very treatable with the right inhaler.
                </p>
              </div>
            </Link>
            <Link className="t rv d1" href="/pulmonology/copd/" data-g="air">
              <span className="ico">
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M24 6v14M24 20c-4 0-6 3-9 2M24 20c4 0 6 3 9 2" />
                  <path d="M19 14C12 12 6 20 6 30c0 8 4 12 9 11 4-1 5-5 5-10V18" />
                  <path d="M29 14c7-2 13 6 13 16 0 8-4 12-9 11-4-1-5-5-5-10V18" />
                  <circle cx="13" cy="32" r="1.5" />
                  <circle cx="35" cy="30" r="1.5" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>COPD</h3>
                <p>Long-term breathlessness, often after years of smoke.</p>
              </div>
            </Link>
            <Link
              className="t rv d2"
              href="/pulmonology/chronic-cough/"
              data-g="air"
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
                  <path d="M8 24c0-8 6-14 14-14" />
                  <path d="M26 18c6 0 8 4 14 4M26 26c6 0 8 4 14 4M26 34c4 0 6 2 10 2" />
                  <path d="M8 24c0 6 4 10 10 10" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Chronic cough</h3>
                <p>A cough that has lasted more than 8 weeks.</p>
              </div>
            </Link>
            <Link
              className="t rv d1"
              href="/pulmonology/tuberculosis/"
              data-g="inf"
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
                  <circle cx="24" cy="24" r="8" />
                  <path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M11 37l4-4" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Tuberculosis (TB)</h3>
                <p>Curable with the full course of treatment.</p>
              </div>
            </Link>
            <Link
              className="t rv d2"
              href="/pulmonology/interstitial-lung-disease/"
              data-g="deep"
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
                  <path d="M8 40c6-4 6-10 2-16s0-14 8-16" />
                  <path d="M40 40c-6-4-6-10-2-16s0-14-8-16" />
                  <path d="M16 30l6-4 4 6 6-4" />
                  <path d="M18 20l4 2 6-4" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Interstitial lung disease</h3>
                <p>Scarring or stiffness of the lung tissue.</p>
              </div>
            </Link>
            <Link
              className="t wide ph rv"
              href="/pulmonology/sleep-apnoea/"
              data-g="sleep"
            >
              <img loading="lazy" src="/images/scenes/b-sleep.jpg" alt="" />
              <span className="more">{ARR}</span>
              <div className="card">
                <h3>Sleep apnoea and snoring</h3>
                <p>Breathing that stops in sleep, leaving you tired all day.</p>
              </div>
            </Link>
            <Link
              className="t rv d1"
              href="/pulmonology/chest-infections/"
              data-g="inf"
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
                  <path d="M24 30v12" />
                  <path d="M14 26a10 10 0 1 1 20 0" />
                  <path d="M18 18h12M24 12v12" />
                  <circle cx="12" cy="36" r="2" />
                  <circle cx="36" cy="36" r="2" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Pneumonia and chest infections</h3>
                <p>Including infections that keep coming back.</p>
              </div>
            </Link>
            <Link
              className="t rv d2"
              href="/pulmonology/pleural-effusion/"
              data-g="deep"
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
                  <path d="M10 40c0-16 4-30 14-32 10 2 14 16 14 32z" />
                  <path d="M12 32c4 2 8-2 12 0s8 2 12 0" />
                  <path d="M11 37c4 2 9-1 13 0s9 2 13 0" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Fluid around the lung</h3>
                <p>
                  Pleural effusion: finding the cause and draining it safely.
                </p>
              </div>
            </Link>
            <Link
              className="t rv d1"
              href="/pulmonology/allergies/"
              data-g="air"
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
                  <path d="M24 42V22" />
                  <path d="M24 22c-8 0-12-6-12-14 8 0 12 6 12 14zM24 26c6 0 10-4 10-10-6 0-10 4-10 10z" />
                  <circle cx="36" cy="32" r="1.6" />
                  <circle cx="40" cy="26" r="1.6" />
                  <circle cx="32" cy="38" r="1.6" />
                </svg>
              </span>
              <span className="more">{ARR}</span>
              <div>
                <h3>Breathing allergies</h3>
                <p>Dust, pollen and seasonal triggers for nose and chest.</p>
              </div>
            </Link>
            <Link
              className="t rv d2"
              href={QUIT}
              data-g="air"
              style={{ background: "var(--amber)", boxShadow: "none" }}
            >
              <span className="ico" style={{ color: "var(--ink)" }}>
                <svg
                  viewBox="0 0 48 48"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="6" y="28" width="30" height="8" rx="2" />
                  <path d="M30 28v8" />
                  <path d="M40 28v8M44 28v8" />
                  <path d="M8 14l32 26" />
                </svg>
              </span>
              <span className="more" style={{ background: "#fff" }}>
                {ARR}
              </span>
              <div>
                <span className="tag" style={{ color: "var(--on-amber)" }}>
                  Both doctors
                </span>
                <h3>Quit smoking</h3>
                <p style={{ color: "var(--on-amber)" }}>
                  Your lungs and the craving, treated together.
                </p>
              </div>
            </Link>
            <Link className="t wide night rv" href={ML} data-g="air">
              <span className="duo">
                <img loading="lazy" src={ANISH} alt="" />
                <img loading="lazy" src={PALLAVI} alt="" />
              </span>
              <span className="more">{ARR}</span>
              <div>
                <span className="tag">Both doctors</span>
                <h3>Mind and lungs</h3>
                <p>
                  Breathlessness and anxiety often feed each other. See both
                  doctors under one roof.
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* AIRWAY STORY */}
      <section className="aw" id="airway">
        <div className="aw-pin">
          <div className="w aw-g">
            <div>
              <span className="eyebrow">Inside your airways</span>
              <h2 className="h2">
                Why your chest feels <span className="it">tight.</span>
              </h2>
              <div className="aw-steps" id="awSteps">
                <div className="on">
                  <small>01 · A healthy airway</small>
                  <h3>Wide open, calm lining</h3>
                  <p>
                    Air moves in and out of thousands of small tubes without
                    effort. You do not notice you are breathing.
                  </p>
                </div>
                <div>
                  <small>02 · During asthma or COPD</small>
                  <h3>Swollen, tight and blocked</h3>
                  <p>
                    The lining swells, the muscle around the tube squeezes and
                    mucus builds up. The opening shrinks, so every breath takes
                    work, and the chest feels tight.
                  </p>
                </div>
                <div>
                  <small>03 · With the right treatment</small>
                  <h3>The opening comes back</h3>
                  <p>
                    The right inhaler, used the right way, calms the lining and
                    relaxes the muscle. Many people use their inhaler in a way
                    that delivers less medicine, so we check technique at every
                    visit.
                  </p>
                </div>
              </div>
              <div className="aw-bar">
                <i>
                  <b id="awB0"></b>
                </i>
                <i>
                  <b id="awB1"></b>
                </i>
                <i>
                  <b id="awB2"></b>
                </i>
              </div>
              <p className="aw-note">
                An illustration of an airway in cross-section, not a
                measurement.
              </p>
            </div>
            <div className="aw-art" aria-hidden="true">
              <svg viewBox="0 0 520 520">
                <circle
                  cx="260"
                  cy="260"
                  r="236"
                  fill="none"
                  stroke="#3A362E"
                  strokeWidth="1.5"
                  strokeDasharray="3 9"
                />
                <circle cx="260" cy="260" r="210" fill="#FAF0DC" />
                <circle
                  id="awMus"
                  cx="260"
                  cy="260"
                  r="178"
                  fill="none"
                  stroke="#F29D0F"
                  strokeWidth="12"
                  strokeDasharray="20 10"
                />
                <circle id="awLin" cx="260" cy="260" r="166" fill="#EFCE9A" />
                <circle id="awLum" cx="260" cy="260" r="138" fill="#2E2B26" />
                <g id="awMuc" opacity="0" fill="#F7F3EA">
                  <ellipse cx="200" cy="230" rx="26" ry="16" />
                  <ellipse cx="318" cy="292" rx="22" ry="14" />
                  <ellipse cx="272" cy="206" rx="14" ry="10" />
                </g>
                <g id="awAir" fill="#F29D0F"></g>
              </svg>
              <div className="aw-lab">
                <span style={{ "--c": "#F29D0F" } as React.CSSProperties}>
                  Muscle
                </span>
                <span style={{ "--c": "#EFCE9A" } as React.CSSProperties}>
                  Lining
                </span>
                <span style={{ "--c": "#F7F3EA" } as React.CSSProperties}>
                  Mucus
                </span>
              </div>
              <div className="aw-read">
                <small>Airway opening</small>
                <b id="awPct">100%</b>
                <div className="m">
                  <i id="awM"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="sec" id="services">
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">How we help</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Five ways to</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">breathe easier.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Most people start with a lung assessment. Tests are chosen for
              your symptoms, never a fixed package.
            </p>
          </div>
          <ul className="sv" id="sv">
            <li className="rv">
              <Link href="/pulmonology/lung-assessment/">
                <span className="n">01</span>
                <h3>
                  Lung <span className="it">assessment</span>
                </h3>
                <div className="pc">
                  <p>
                    Your history, a careful chest examination and a clear look
                    at any reports you bring. You leave knowing what is likely
                    going on and what comes next.
                  </p>
                  <div className="tags">
                    <span>Bring old X-rays and reports</span>
                    <span>Adults</span>
                  </div>
                </div>
                <span className="go">{ARR}</span>
                <span className="th">
                  <img
                    loading="lazy"
                    src="/images/doctors/a-steth.jpg"
                    alt=""
                  />
                </span>
              </Link>
            </li>
            <li className="rv">
              <Link href="/pulmonology/breathing-tests/">
                <span className="n">02</span>
                <h3>
                  Breathing <span className="it">tests</span>
                </h3>
                <div className="pc">
                  <p>
                    Spirometry and lung function tests (PFT) measure how much
                    air you move and how fast, to confirm asthma or COPD and
                    track progress.
                  </p>
                  <div className="tags">
                    <span>Spirometry</span>
                    <span>PFT</span>
                    <span>At the clinic or arranged</span>
                  </div>
                </div>
                <span className="go">{ARR}</span>
                <span className="th">
                  <img loading="lazy" src="/images/doctors/a-plan.jpg" alt="" />
                </span>
              </Link>
            </li>
            <li className="rv">
              <Link href="/pulmonology/sleep-study/">
                <span className="n">03</span>
                <h3>
                  Sleep <span className="it">study</span>
                </h3>
                <div className="pc">
                  <p>
                    A night-time recording of breathing, oxygen and sleep to
                    find sleep apnoea, and to set up CPAP if you need it.
                  </p>
                  <div className="tags">
                    <span>Snoring</span>
                    <span>CPAP</span>
                    <span>At home or in a lab</span>
                  </div>
                </div>
                <span className="go">{ARR}</span>
                <span className="th">
                  <img loading="lazy" src="/images/scenes/b-steth.jpg" alt="" />
                </span>
              </Link>
            </li>
            <li className="rv">
              <Link href="/pulmonology/procedures/">
                <span className="n">04</span>
                <h3>
                  Bronchoscopy and <span className="it">procedures</span>
                </h3>
                <div className="pc">
                  <p>
                    A thin camera looks inside the airways to find infections or
                    blockages. I also perform pleuroscopy and drains
                    fluid around the lung.
                  </p>
                  <div className="tags">
                    <span>Bronchoscopy</span>
                    <span>Pleuroscopy</span>
                    <span>Arranged at a facility</span>
                  </div>
                </div>
                <span className="go">{ARR}</span>
                <span className="th">
                  <img loading="lazy" src="/images/doctors/a-xray.jpg" alt="" />
                </span>
              </Link>
            </li>
            <li className="rv">
              <Link href="/pulmonology/inhaler-and-medicine-review/">
                <span className="n">05</span>
                <h3>
                  Inhaler and <span className="it">medicine review</span>
                </h3>
                <div className="pc">
                  <p>
                    We check every inhaler you use, your technique and your
                    doses, and simplify where we can. Second opinions welcome.
                  </p>
                  <div className="tags">
                    <span>Technique check</span>
                    <span>Second opinions</span>
                  </div>
                </div>
                <span className="go">{ARR}</span>
                <span className="th">
                  <img
                    loading="lazy"
                    src="/images/doctors/a-inhaler.jpg"
                    alt=""
                  />
                </span>
              </Link>
            </li>
          </ul>
        </div>
        <div className="svp" id="svp" aria-hidden="true">
          <img loading="lazy" alt="" id="svpI" />
        </div>
      </section>

      {/* BREATHLESSNESS LADDER */}
      <section className="sec" id="ladder" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="ld rv">
            <div className="ld-g">
              <div>
                <span className="eyebrow">A 30-second check</span>
                <h2 className="h2" style={{ marginTop: "16px" }}>
                  How far before you are{" "}
                  <span className="it">out of breath?</span>
                </h2>
              </div>
              <p className="lede">
                This is the breathlessness scale (mMRC) chest doctors use
                worldwide. Pick the line that fits you on most days.
              </p>
            </div>
            <div className="ld-path" aria-hidden="true">
              <svg viewBox="0 0 1000 150" preserveAspectRatio="none">
                <path
                  className="road"
                  d="M20 120 C250 120 300 70 500 80 S800 120 980 100"
                />
                <path
                  className="walked"
                  id="ldWalk"
                  pathLength={1}
                  strokeDasharray="1 1"
                  strokeDashoffset="1"
                  d="M20 120 C250 120 300 70 500 80 S800 120 980 100"
                />
              </svg>
              <div className="ld-who" id="ldWho" style={{ left: "4%" }}>
                <span className="ld-puff" id="ldPuff">
                  <i></i>
                  <i></i>
                  <i></i>
                </span>
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="34" cy="10" r="6" />
                  <path d="M32 18l-4 18 8 8v14M28 36l-8 22M30 22l-10 8M33 22l10 8" />
                </svg>
              </div>
              <div className="ld-marks">
                <span>Home</span>
                <span>A short walk</span>
                <span>The park</span>
                <span>Hard exercise</span>
              </div>
            </div>
            <div className="ld-opts" id="ldOpts">
              <button type="button" aria-pressed="false" data-v="0" data-x="92">
                <b>0</b>
                <span>Only with hard exercise</span>
              </button>
              <button type="button" aria-pressed="false" data-v="1" data-x="70">
                <b>1</b>
                <span>When hurrying, or walking up a slight slope</span>
              </button>
              <button type="button" aria-pressed="false" data-v="2" data-x="48">
                <b>2</b>
                <span>
                  I walk slower than people my age, or stop to catch my breath
                </span>
              </button>
              <button type="button" aria-pressed="false" data-v="3" data-x="28">
                <b>3</b>
                <span>
                  I stop after about 100 metres, or a few minutes on flat ground
                </span>
              </button>
              <button type="button" aria-pressed="false" data-v="4" data-x="8">
                <b>4</b>
                <span>Too breathless to leave the house, or when dressing</span>
              </button>
            </div>
            <div className="ld-res" aria-live="polite">
              <div>
                <h3 id="ldT">Pick the line that fits you</h3>
                <p id="ldP">
                  Your result appears here. Nothing is saved or sent.
                </p>
                <small>
                  A guide, not a diagnosis. Sudden or severe breathlessness
                  needs 112 or 108 straight away.
                </small>
              </div>
              <Link
                className="btn b-amber"
                href={BOOK}
                id="ldB"
                style={{ display: "none" }}
              >
                Book a lung assessment <span className="ar">{ARR}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* DOCTOR */}
      <section className="sec" id="doctor" style={{ paddingTop: "20px" }}>
        <div className="w dr">
          <div className="dr-img rv">
            <div className="arch">
              <img
                loading="lazy"
                src="/images/doctors/a-desk.jpg"
                alt="Dr. Anish Kumar at his desk"
                id="drImg"
              />
            </div>
            <div className="yrs">
              <span>
                <b data-n="11" data-s="+">
                  0
                </b>
                years in respiratory medicine
              </span>
            </div>
          </div>
          <div className="rvg">
            <span className="eyebrow rv">Your chest physician</span>
            <h2 className="h2">
              <span className="ln">
                <span>Dr. Anish</span>
              </span>
              <span className="ln">
                <span>
                  <span className="it">Kumar</span>
                </span>
              </span>
            </h2>
            <p className="lede rv d1">
              Trained at India’s national institute for TB and respiratory
              diseases, with hands-on experience from everyday asthma care to
              complex procedures and critical care.
            </p>
            <ul className="tl rv d2">
              <li>
                <b>MBBS</b>, Patna Medical College and Hospital (PMCH)
              </li>
              <li>
                <b>DNB Respiratory Medicine</b>, National Institute of
                Tuberculosis and Respiratory Diseases (NITRD), Delhi
              </li>
              <li>
                <b>Senior Resident</b>, NITRD, Delhi
              </li>
              <li>
                <b>Consultant</b>, Max Institute of Respiratory, Critical Care
                and Sleep Medicine, Delhi
              </li>
              <li>
                Special interest in <b>asthma, COPD, TB, bronchoscopy</b> and{" "}
                <b>ECMO</b>
              </li>
              <li>
                Contributor to research publications in respiratory medicine
              </li>
            </ul>
            <div className="dr-acts rv d3">
              <Link className="btn b-amber" href={BOOK}>
                Book with Dr. Anish <span className="ar">{ARR}</span>
              </Link>
              <Link className="btn b-line" href={PROFILE}>
                Full profile
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BRIDGE */}
      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="br rv">
            <div className="br-img">
              <img
                loading="lazy"
                src="/images/team/t-talk.jpg"
                alt="Dr. Pallavi Rajhans and Dr. Anish Kumar reviewing a plan together"
              />
            </div>
            <div className="br-t">
              <span className="eyebrow">Only under one roof</span>
              <h2>
                Breathless and worried?{" "}
                <span className="it">That is common.</span>
              </h2>
              <p>
                Living with a lung condition can bring anxiety, and anxiety can
                make breathing feel worse. Because a psychiatrist works in the
                same clinic, both sides get looked after.
              </p>
              <ul>
                <li>
                  One plan, shared between Dr. Anish and Dr. Pallavi, with your
                  consent
                </li>
                <li>Help to quit smoking, for the lungs and the craving</li>
                <li>
                  Support for sleep, low mood or panic alongside lung care
                </li>
              </ul>
              <div>
                <Link className="btn b-amber" href={ML}>
                  How the mind and lungs connect{" "}
                  <span className="ar">{ARR}</span>
                </Link>
              </div>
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
                <li>
                  Sudden or severe breathlessness, or lips and fingertips
                  turning blue
                </li>
                <li>Coughing up more than a little blood</li>
                <li>
                  Chest pain, fainting, or an asthma attack where the reliever
                  inhaler is not helping
                </li>
              </ul>
              <p
                style={{
                  marginTop: "12px",
                  color: "#5B1C1C",
                  fontSize: "14px",
                }}
              >
                We are an outpatient clinic and cannot offer emergency care. For
                a mental health crisis, call Tele-MANAS 14416.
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
                What does a pulmonologist do that a general physician does not?
                <i></i>
              </summary>
              <p>
                A pulmonologist, or chest physician, specialises in the lungs
                and breathing. That means deeper experience with long-term
                conditions like asthma, COPD and lung scarring, with breathing
                tests and sleep studies, and with procedures like bronchoscopy.
              </p>
            </details>
            <details>
              <summary>
                What should I bring to my first visit?<i></i>
              </summary>
              <p>
                Any chest X-rays or CT scans (the actual films or the CD, not
                the report alone), recent blood tests, and every inhaler and
                medicine you use. Bringing the inhalers lets us check your
                technique.
              </p>
            </details>
            <details>
              <summary>
                Are inhalers addictive, or full of steroids?<i></i>
              </summary>
              <p>
                Inhalers are not addictive. Some contain a steroid, but the dose
                is small and goes straight to the lungs, so it is much lower
                than steroid tablets. I will explain what is in yours
                and why.
              </p>
            </details>
            <details>
              <summary>
                Is TB curable?<i></i>
              </summary>
              <p>
                Yes. TB is curable when the full course of medicines is taken,
                usually for at least six months. Stopping early can make it
                harder to treat, so we support you through the whole course.
              </p>
            </details>
            <details>
              <summary>
                Are breathing tests done at the clinic?<i></i>
              </summary>
              <p>
                Simple tests can be done during your visit, and others are
                arranged at a partner lab or hospital. We tell you exactly where
                and why before you go.
              </p>
            </details>
            <details>
              <summary>
                Do you see children?<i></i>
              </summary>
              <p>
                Dr. Anish mainly sees adults and teenagers. Please call us about
                younger children.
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
              Breathe a little <span className="it">easier.</span> Start here.
            </h2>
            <div>
              <p>
                Call, WhatsApp or book online. Clinic hours: {hoursSentence()}.
              </p>
              <div className="acts">
                <Link className="btn b-amber" href={BOOK}>
                  Book with Dr. Anish <span className="ar">{ARR}</span>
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
