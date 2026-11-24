"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { hoursSentence } from "@/lib/hours";
import { siteConfig } from "@/lib/site-config";

// Where to start — ported from hoping-horizons-where-to-start.html (start-src.html).
// The result panel is injected HTML (like the preview); confirm spans are
// compile-time gated to match ConfirmChip's production behaviour.

const BOOK = "/book/";
const TEL = `tel:${siteConfig.phone.e164}`;
const PALLAVI = "/images/clinic/dr-pallavi-headshot-square.jpg";
const ANISH = "/images/doctors/avatar-anish.jpg";
const PROD = process.env.NODE_ENV === "production";
const CFM = (t: string) =>
  PROD ? "" : '<span class="confirm">? ' + t + "</span>";
const TICK =
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ARRS =
  '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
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

/* symptom data: [label, side p/a/b, page keys] */
const M: [string, string, string[]][] = [
  ["Worry or panic", "p", ["anx"]],
  ["Low mood, lost interest", "p", ["dep"]],
  ["Poor sleep", "p", ["ins"]],
  ["Stress or burnout", "p", ["str"]],
  ["Unwanted thoughts or checking", "p", ["ocd"]],
  ["Big mood swings", "p", ["bip"]],
  ["Hearing or seeing things", "p", ["psy"]],
  ["Focus or restlessness", "p", ["adhd"]],
  ["A loss or trauma", "p", ["tra"]],
  ["Drinking, smoking or drugs", "p", ["add"]],
  ["Pregnancy or after birth", "p", ["wom"]],
];
const LG: [string, string, string[]][] = [
  ["Cough over 3 weeks", "a", ["cough"]],
  ["Wheeze or tight chest", "a", ["ast", "copd"]],
  ["Breathless walking or on stairs", "a", ["copd", "ast", "bt"]],
  ["Snoring or stopping breathing in sleep", "a", ["osa", "ss"]],
  ["Fever, weight loss or night sweats", "a", ["tb"]],
  ["Infections that keep coming back", "a", ["inf"]],
  ["A scan showed something", "a", ["ild", "ple"]],
  ["Breathless and anxious together", "b", ["ml", "anx"]],
  ["Want to quit smoking", "b", ["qs"]],
];
/* page key -> [title, side label, url] */
const PG: Record<string, [string, string, string]> = {
  anx: ["Anxiety and panic", "Psychiatry", "/psychiatry/anxiety/"],
  dep: ["Depression", "Psychiatry", "/psychiatry/depression/"],
  ins: ["Sleep problems and insomnia", "Psychiatry", "/psychiatry/insomnia/"],
  str: ["Stress and burnout", "Psychiatry", "/psychiatry/stress-and-burnout/"],
  ocd: ["OCD", "Psychiatry", "/psychiatry/ocd/"],
  bip: ["Bipolar disorder", "Psychiatry", "/psychiatry/bipolar-disorder/"],
  psy: ["Schizophrenia and psychosis", "Psychiatry", "/psychiatry/psychosis/"],
  adhd: ["ADHD", "Psychiatry", "/psychiatry/adhd/"],
  tra: ["Trauma, grief and PTSD", "Psychiatry", "/psychiatry/trauma-and-ptsd/"],
  add: ["Addiction and de-addiction", "Psychiatry", "/psychiatry/addiction/"],
  wom: [
    "Women's mental health",
    "Psychiatry",
    "/psychiatry/womens-mental-health/",
  ],
  kid: [
    "Child and teen mental health",
    "Psychiatry",
    "/psychiatry/child-and-adolescent/",
  ],
  cough: ["Chronic cough", "Pulmonology", "/pulmonology/chronic-cough/"],
  ast: ["Asthma", "Pulmonology", "/pulmonology/asthma/"],
  copd: ["COPD", "Pulmonology", "/pulmonology/copd/"],
  bt: ["Breathing tests", "Pulmonology", "/pulmonology/breathing-tests/"],
  osa: [
    "Sleep apnoea and snoring",
    "Pulmonology",
    "/pulmonology/sleep-apnoea/",
  ],
  ss: ["Sleep study", "Pulmonology", "/pulmonology/sleep-study/"],
  tb: ["Tuberculosis", "Pulmonology", "/pulmonology/tuberculosis/"],
  inf: ["Chest infections", "Pulmonology", "/pulmonology/chest-infections/"],
  ild: [
    "Interstitial lung disease",
    "Pulmonology",
    "/pulmonology/interstitial-lung-disease/",
  ],
  ple: [
    "Fluid around the lung",
    "Pulmonology",
    "/pulmonology/pleural-effusion/",
  ],
  ml: ["Mind and lungs", "Both doctors", "/mind-and-lungs/"],
  qs: ["Quit smoking", "Both doctors", "/quit-smoking/"],
  pa: [
    "Psychiatric assessment",
    "Psychiatry",
    "/psychiatry/psychiatric-assessment/",
  ],
  la: ["Lung assessment", "Pulmonology", "/pulmonology/lung-assessment/"],
};

export function StartPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const $ = (s: string, r: ParentNode = el) =>
      r.querySelector(s) as HTMLElement;
    const $$ = (s: string, r: ParentNode = el) =>
      [...r.querySelectorAll(s)] as HTMLElement[];

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.08 },
    );
    $$(".rv,.rvg").forEach((x) => io.observe(x));

    const A: {
      who: string | null;
      sym: Record<number, number>;
      urg: boolean;
      dur: number | null;
    } = { who: null, sym: {}, urg: false, dur: null };
    let step = 0;
    const steps = $$(".wz-step"),
      rail = $$("#rail li"),
      next = $("#next") as HTMLButtonElement,
      back = $("#back") as HTMLElement;
    const sym = (i: number) => (i >= 100 ? LG[i - 100] : M[i]);
    const ok = () =>
      step === 0
        ? !!A.who
        : step === 1
          ? A.urg || Object.keys(A.sym).length > 0
          : step === 2
            ? A.dur !== null
            : true;

    const result = () => {
      const rH = $("#rH"),
        rb = $("#rBody");
      if (A.urg) {
        rH.innerHTML = 'Please get <span class="it">help now</span>';
        rb.innerHTML =
          '<div class="res-urgent"><h3>Do not wait for a clinic visit</h3><p>Thoughts of self-harm, chest pain, blue lips or coughing up blood need urgent care. If you are safe to, call now.</p><div class="nums"><a href="tel:112"><b>112</b><span>Emergency</span></a><a href="tel:108"><b>108</b><span>Ambulance</span></a><a href="tel:14416"><b>14416</b><span>Tele-MANAS, free, 24x7</span></a></div></div>';
        return;
      }
      let p = 0,
        a = 0;
      const pages: Record<string, number> = {};
      Object.keys(A.sym).forEach((k) => {
        const s = sym(+k);
        if (s[1] === "p") p++;
        else if (s[1] === "a") a++;
        else {
          p++;
          a++;
        }
        s[2].forEach((g, i) => {
          pages[g] = (pages[g] || 0) + (3 - i);
        });
      });
      if (A.who === "child") pages.kid = (pages.kid || 0) + 5;
      const both = p > 0 && a > 0,
        first = both ? (p >= a ? "p" : "a") : p > 0 ? "p" : "a";
      pages[first === "p" ? "pa" : "la"] =
        (pages[first === "p" ? "pa" : "la"] || 0) + 1;
      const name = first === "p" ? "Dr. Pallavi" : "Dr. Anish";
      rH.innerHTML = both
        ? 'See <span class="it">both doctors</span>'
        : 'Start with <span class="it">' + name + "</span>";
      const card = (k: string) => {
        const isP = k === "p",
          role = both
            ? k === first
              ? "See first"
              : "Also see"
            : k === first
              ? "Start here"
              : "If needed",
          why = isP
            ? "Psychiatrist, MD (AIIMS). " +
              (A.who === "child"
                ? "Certified in child and adolescent psychiatry."
                : "Mood, worry, sleep, addiction and women's mental health.")
            : "Pulmonologist, DNB (NITRD). Asthma, COPD, cough, TB, sleep apnoea and procedures.";
        return (
          '<div class="rdoc' +
          (k === first ? " first" : both ? "" : " off") +
          '"><img loading="lazy" src="' +
          (isP ? PALLAVI : ANISH) +
          '" alt=""><div><small>' +
          role +
          "</small><b>" +
          (isP ? "Dr. Pallavi Rajhans" : "Dr. Anish Kumar") +
          "</b><p>" +
          why +
          "</p></div></div>"
        );
      };
      const top = Object.keys(pages)
        .sort((x, y) => pages[y] - pages[x])
        .slice(0, 4);
      let h =
        '<div class="res-docs">' +
        card(first) +
        card(first === "p" ? "a" : "p") +
        '</div><div class="res-pages"><h3>Worth reading first</h3><ul>' +
        top
          .map(
            (g) =>
              '<li><a href="' +
              PG[g][2] +
              '"><span>' +
              PG[g][0] +
              "<em>" +
              PG[g][1] +
              "</em></span>" +
              ARRS +
              "</a></li>",
          )
          .join("") +
        "</ul></div>";
      const notes: string[] = [];
      if (A.dur === 0 && a > 0)
        notes.push(
          "Chest symptoms that began in the last few days, especially with fever, may need your family doctor or an urgent check first. If they last beyond 3 weeks, a lung assessment helps.",
        );
      if (A.dur === 2)
        notes.push(
          "Problems that have lasted months deserve a proper assessment. Bring any old reports and medicines to your first visit.",
        );
      if (A.who === "child" && a > 0)
        notes.push(
          "Lung care for children: please call us to check age range first. " +
            CFM("ages"),
        );
      if (A.who === "other")
        notes.push(
          "If they are unsure about coming, you can book a first conversation for yourself to talk it through.",
        );
      h += notes.map((n) => '<p class="res-note on">' + n + "</p>").join("");
      h +=
        '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px"><a class="btn b-amber" href="' +
        BOOK +
        '">Book with ' +
        (both ? "both doctors" : name) +
        ' <span class="ar">' +
        ARRS +
        '</span></a><a class="btn b-line" href="' +
        TEL +
        '">Call ' +
        siteConfig.phone.display +
        "</a></div>";
      rb.innerHTML = h;
    };

    const show = () => {
      steps.forEach((s, i) => s.classList.toggle("on", i === step));
      rail.forEach((l, i) => {
        l.classList.toggle("on", i === step);
        l.classList.toggle("done", i < step);
      });
      back.style.visibility = step > 0 ? "visible" : "hidden";
      next.style.display = step === 3 ? "none" : "inline-flex";
      next.disabled = !ok();
      (next.firstChild as Text).textContent =
        step === 2 ? "See my answer " : "Next ";
      if (step === 3) result();
      if (innerWidth < 1100) {
        const r = $("#wz").getBoundingClientRect();
        if (r.top < 0)
          window.scrollBy({ top: r.top - 100, behavior: "smooth" });
      }
    };

    const offs: (() => void)[] = [];
    const on = (t: EventTarget, ev: string, f: EventListener) => {
      t.addEventListener(ev, f);
      offs.push(() => t.removeEventListener(ev, f));
    };

    $$("#who button").forEach((b) =>
      on(b, "click", () => {
        $$("#who button").forEach((x) =>
          x.setAttribute("aria-pressed", String(x === b)),
        );
        A.who = b.dataset.v ?? null;
        $("#s0").textContent = (
          b.querySelector("b") as HTMLElement
        ).textContent;
        next.disabled = false;
        window.setTimeout(() => {
          step = 1;
          show();
        }, 350);
      }),
    );
    $$('.wz-step[data-s="1"] .fc').forEach((b) =>
      on(b, "click", () => {
        const isOn = b.getAttribute("aria-pressed") !== "true";
        b.setAttribute("aria-pressed", String(isOn));
        if (b.dataset.u) A.urg = isOn;
        else {
          const i = +(b.dataset.i ?? "0");
          if (isOn) A.sym[i] = 1;
          else delete A.sym[i];
        }
        const n = Object.keys(A.sym).length;
        $("#s1").textContent = A.urg
          ? "Needs help now"
          : n
            ? n + " picked"
            : "Pick any";
        next.disabled = !ok();
        if (A.urg)
          window.setTimeout(() => {
            step = 3;
            show();
          }, 300);
      }),
    );
    $$("#dur button").forEach((b) =>
      on(b, "click", () => {
        $$("#dur button").forEach((x) =>
          x.setAttribute("aria-pressed", String(x === b)),
        );
        A.dur = +(b.dataset.v ?? "0");
        $("#s2").textContent = (
          b.querySelector("b") as HTMLElement
        ).textContent;
        next.disabled = false;
        window.setTimeout(() => {
          step = 3;
          show();
        }, 350);
      }),
    );
    on(next, "click", () => {
      if (ok() && step < 3) {
        step++;
        show();
      }
    });
    on(back, "click", () => {
      if (A.urg && step === 3) step = 1;
      else if (step > 0) step--;
      show();
    });
    show();

    return () => {
      offs.forEach((f) => f());
      io.disconnect();
    };
  }, []);

  return (
    <div className="dp dp-start dp-dpx" ref={root}>
      <section className="ws">
        <div className="w">
          <div className="ws-head rvg">
            <div>
              <span className="eyebrow rv">Where to start</span>
              <h1>
                <span className="ln">
                  <span>Not sure who</span>
                </span>
                <span className="ln">
                  <span>
                    to <span className="it">see first?</span>
                  </span>
                </span>
              </h1>
            </div>
            <p className="lede rv d1">
              Three quick questions. We will point you to the right doctor, or
              both, and the pages worth reading before your visit.
            </p>
          </div>

          <div className="wz rv" id="wz">
            <aside className="wz-rail">
              <ol id="rail">
                <li className="on">
                  <i>1</i>
                  <span>
                    <b>Who is it for</b>
                    <small id="s0">Pick one</small>
                  </span>
                </li>
                <li>
                  <i>2</i>
                  <span>
                    <b>What is going on</b>
                    <small id="s1">Pick any</small>
                  </span>
                </li>
                <li>
                  <i>3</i>
                  <span>
                    <b>How long</b>
                    <small id="s2">Pick one</small>
                  </span>
                </li>
                <li>
                  <i>4</i>
                  <span>
                    <b>Your answer</b>
                    <small>Doctor and pages</small>
                  </span>
                </li>
              </ol>
              <p className="priv">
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
                Your answers stay on this page. Nothing is saved or sent.
              </p>
            </aside>

            <div className="wz-card" aria-live="polite">
              {/* STEP 1 */}
              <div className="wz-step on" data-s="0">
                <small className="k">Question 1 of 3</small>
                <h2>
                  Who are you looking for <span className="it">help for?</span>
                </h2>
                <div className="who" id="who">
                  <button type="button" aria-pressed="false" data-v="me">
                    <svg
                      viewBox="0 0 48 48"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    >
                      <circle cx="24" cy="16" r="8" />
                      <path d="M8 42c2-9 8-14 16-14s14 5 16 14" />
                    </svg>
                    <span>
                      <b>Myself</b>
                      <span>An adult, 18 or over</span>
                    </span>
                  </button>
                  <button type="button" aria-pressed="false" data-v="child">
                    <svg
                      viewBox="0 0 48 48"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    >
                      <circle cx="17" cy="14" r="7" />
                      <circle cx="34" cy="22" r="5" />
                      <path d="M4 42c1-8 6-13 13-13s11 4 12 9M28 42c1-6 3-9 6-9s6 3 7 9" />
                    </svg>
                    <span>
                      <b>My child or teen</b>
                      <span>Under 18</span>
                    </span>
                  </button>
                  <button type="button" aria-pressed="false" data-v="other">
                    <svg
                      viewBox="0 0 48 48"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                    >
                      <circle cx="16" cy="16" r="7" />
                      <circle cx="33" cy="16" r="7" />
                      <path d="M3 42c1-8 6-13 13-13 4 0 7 2 9 4M23 42c1-8 5-13 10-13s10 5 11 13" />
                    </svg>
                    <span>
                      <b>Someone I care for</b>
                      <span>A parent, partner or friend</span>
                    </span>
                  </button>
                </div>
              </div>
              {/* STEP 2 */}
              <div className="wz-step" data-s="1">
                <small className="k">Question 2 of 3</small>
                <h2>
                  What has been <span className="it">going on?</span>
                </h2>
                <div className="grp">
                  <h3>
                    <svg viewBox="-10 -10 260 220">
                      <use
                        href="#sy-brain"
                        style={{
                          fill: "none",
                          stroke: "currentColor",
                          strokeWidth: "14",
                          strokeLinecap: "round",
                        }}
                      />
                    </svg>
                    Mind, mood and sleep
                  </h3>
                  <div className="chips" id="cm">
                    {M.map((c, i) => (
                      <button
                        type="button"
                        key={c[0]}
                        className="fc"
                        aria-pressed="false"
                        data-i={i}
                      >
                        <i dangerouslySetInnerHTML={{ __html: TICK }} />
                        {c[0]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grp">
                  <h3>
                    <svg viewBox="-10 -10 260 240">
                      <use
                        href="#sy-lungs"
                        style={
                          {
                            fill: "none",
                            stroke: "currentColor",
                            strokeWidth: "14",
                            strokeLinecap: "round",
                            "--airw": "12",
                          } as React.CSSProperties
                        }
                      />
                    </svg>
                    Breathing and chest
                  </h3>
                  <div className="chips" id="cl">
                    {LG.map((c, i) => (
                      <button
                        type="button"
                        key={c[0]}
                        className="fc"
                        aria-pressed="false"
                        data-i={100 + i}
                      >
                        <i dangerouslySetInnerHTML={{ __html: TICK }} />
                        {c[0]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grp">
                  <h3>Needs help now</h3>
                  <div className="chips">
                    <button
                      className="fc red"
                      type="button"
                      aria-pressed="false"
                      data-u="1"
                    >
                      <i dangerouslySetInnerHTML={{ __html: TICK }} />
                      Thoughts of self-harm, chest pain, blue lips or coughing
                      blood
                    </button>
                  </div>
                </div>
              </div>
              {/* STEP 3 */}
              <div className="wz-step" data-s="2">
                <small className="k">Question 3 of 3</small>
                <h2>
                  How long has this <span className="it">been happening?</span>
                </h2>
                <div className="dur" id="dur">
                  <button type="button" aria-pressed="false" data-v="0">
                    <span className="bar">
                      <i className="f"></i>
                      <i></i>
                      <i></i>
                    </span>
                    <b>A few days</b>
                    <span>Started recently</span>
                  </button>
                  <button type="button" aria-pressed="false" data-v="1">
                    <span className="bar">
                      <i className="f"></i>
                      <i className="f"></i>
                      <i></i>
                    </span>
                    <b>A few weeks</b>
                    <span>Up to about 2 months</span>
                  </button>
                  <button type="button" aria-pressed="false" data-v="2">
                    <span className="bar">
                      <i className="f"></i>
                      <i className="f"></i>
                      <i className="f"></i>
                    </span>
                    <b>Months or longer</b>
                    <span>Or it keeps coming back</span>
                  </button>
                </div>
              </div>
              {/* RESULT */}
              <div className="wz-step" data-s="3" id="res">
                <small className="k">Your answer</small>
                <h2 id="rH">
                  Start with <span className="it">Dr. Pallavi</span>
                </h2>
                <div id="rBody"></div>
              </div>

              <div className="wz-nav">
                <button
                  type="button"
                  className="bk"
                  id="back"
                  style={{ visibility: "hidden" }}
                >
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
                  </svg>{" "}
                  Back
                </button>
                <button
                  type="button"
                  className="btn b-amber"
                  id="next"
                  disabled
                >
                  Next <span className="ar">{ARR}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Or browse</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Start from a</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">speciality.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Every condition and service, explained in plain words and checked
              by the doctor who treats it.
            </p>
          </div>
          <div className="hubs">
            <Link className="rv" href="/psychiatry/">
              <img loading="lazy" src="/images/doctors/p-conv.jpg" alt="" />
              <span className="c">
                <span>
                  <b>Psychiatry</b>
                  <span>
                    Anxiety, depression, sleep, addiction and more, with Dr.
                    Pallavi
                  </span>
                </span>
                <span className="go">{ARR}</span>
              </span>
            </Link>
            <Link className="rv d1" href="/pulmonology/">
              <img src="/images/doctors/a-steth.jpg" alt="" />
              <span className="c">
                <span>
                  <b>Pulmonology</b>
                  <span>
                    Asthma, COPD, cough, TB, sleep apnoea and more, with Dr.
                    Anish
                  </span>
                </span>
                <span className="go">{ARR}</span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="cta rv">
            <h2>
              Still unsure? <span className="it">Just call.</span>
            </h2>
            <div>
              <p>
                Tell our front desk what is going on and we will book the right
                doctor. Clinic hours: {hoursSentence()}.
              </p>
              <div className="acts">
                <a className="btn b-amber" href={TEL}>
                  Call {siteConfig.phone.display}{" "}
                  <span className="ar">{ARR}</span>
                </a>
                <Link className="btn b-line" href={BOOK}>
                  Book online
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
