"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ctaHours } from "@/lib/hours";
import { WhoLooksAfter } from "@/components/ui/WhoLooksAfter";
import { siteConfig } from "@/lib/site-config";
import { useReducedMotion } from "@/lib/design-hooks";

// Mind and lungs — ported from hoping-horizons-mind-lungs.html (ml-src.html).

const BOOK = "/book/";
const TEL = `tel:${siteConfig.phone.e164}`;
const PALLAVI = "/images/clinic/dr-pallavi-headshot-square.jpg";
const ANISH = "/images/doctors/avatar-anish.jpg";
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

export function MlPage() {
  const root = useRef<HTMLDivElement>(null);
  const RM = useReducedMotion();
  const rmRef = useRef(RM);
  useEffect(() => {
    rmRef.current = RM;
  }, [RM]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    rmRef.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const $ = (s: string) =>
      el.querySelector(s) as HTMLElement | SVGElement | null;
    const $$ = (s: string) => [...el.querySelectorAll(s)];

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

    ["#hB", "#hL"].forEach((s) => {
      const u = $(s);
      if (!u || rmRef.current) return;
      u.classList.add("off");
      window.setTimeout(() => u.classList.remove("off"), 500);
    });

    /* hero infinity dot */
    const inf = $("#inf") as SVGPathElement,
      inf2 = $("#inf2") as SVGPathElement,
      hd = $("#hDot") as SVGCircleElement;
    const L = inf.getTotalLength(),
      t0 = performance.now();
    let raf = 0;
    const run = (t: number) => {
      const k = ((t - t0) / 9000) % 1,
        pt = inf.getPointAtLength(L * k);
      hd.setAttribute("cx", pt.x.toFixed(1));
      hd.setAttribute("cy", pt.y.toFixed(1));
      inf2.style.strokeDashoffset = String(-k + 0.16);
      if (!rmRef.current) raf = requestAnimationFrame(run);
    };
    run(t0);

    /* loop story */
    const lp = $("#loop") as HTMLElement,
      ringA = $("#ringA") as SVGCircleElement,
      rdot = $("#rdot") as SVGCircleElement,
      core = $("#core") as SVGCircleElement,
      cT = $("#coreT") as SVGTextElement,
      cT2 = $("#coreT2") as SVGTextElement,
      nds = $$(".lp2-art .nd"),
      st = $$("#lSteps div"),
      dts = $$("#lDots i");
    let cur = -1;
    const loopUpd = (vh: number) => {
      const r = lp.getBoundingClientRect(),
        p = rmRef.current
          ? 1
          : Math.max(0, Math.min(1, -r.top / (r.height - vh)));
      const lp_ = Math.min(1, p / 0.78),
        ang = lp_ * 2 * Math.PI * 1.25 - Math.PI / 2;
      const step =
        p < 0.78 ? Math.min(3, Math.floor(((lp_ * 1.25) % 1) * 4 + 0.0001)) : 4;
      if (p < 0.78) {
        rdot.style.opacity = "1";
        rdot.setAttribute("cx", (300 + 210 * Math.cos(ang)).toFixed(1));
        rdot.setAttribute("cy", (300 + 210 * Math.sin(ang)).toFixed(1));
        ringA.setAttribute(
          "stroke-dasharray",
          Math.min(1, lp_ * 1.25).toFixed(3) + " 1",
        );
        ringA.style.opacity = "1";
        core.style.transform = "scale(0)";
        cT.style.opacity = "0";
        cT2.style.opacity = "0";
      } else {
        const q = (p - 0.78) / 0.22;
        rdot.style.opacity = String(Math.max(0, 1 - q * 3));
        const rr = 210 * (1 - Math.min(1, q * 1.4));
        rdot.setAttribute("cx", (300 + rr * Math.cos(-Math.PI / 2)).toFixed(1));
        rdot.setAttribute("cy", (300 + rr * Math.sin(-Math.PI / 2)).toFixed(1));
        ringA.style.opacity = String(Math.max(0.15, 1 - q * 2));
        core.style.transform = "scale(" + Math.min(1, q * 1.6).toFixed(3) + ")";
        cT.style.opacity = q > 0.4 ? "1" : "0";
        cT2.style.opacity = q > 0.4 ? "1" : "0";
      }
      nds.forEach((n, i) => n.classList.toggle("on", step === 4 || i === step));
      if (step !== cur) {
        cur = step;
        st.forEach((d, i) => d.classList.toggle("on", i === step));
        dts.forEach((d, i) => d.classList.toggle("on", i <= step));
      }
    };

    /* breathing tool */
    const modes = $$("#btModes button") as HTMLElement[],
      go = $("#btGo") as HTMLElement,
      orb = $("#btOrb") as HTMLElement,
      lu = $("#btLungs") as HTMLElement,
      ring = $("#btRing") as SVGCircleElement,
      bT = $("#btT") as HTMLElement,
      bS = $("#btS") as HTMLElement;
    let pat = [4, 0, 6],
      runB = false,
      timer: ReturnType<typeof setTimeout> | null = null;
    const stop = () => {
      runB = false;
      if (timer) clearTimeout(timer);
      orb.style.transitionDuration = "1s";
      orb.style.setProperty("--o", "0.62");
      lu.style.transitionDuration = "1s";
      lu.style.setProperty("--l", "0.86");
      bT.textContent = "Ready when you are";
      bS.textContent = "1 minute";
      ring.setAttribute("stroke-dasharray", "0 1");
      (go.firstChild as Text).textContent = "Start one minute ";
    };
    const onMode = (b: HTMLElement) => () => {
      modes.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      pat = (b.dataset.p ?? "4,0,6").split(",").map(Number);
      stop();
    };
    modes.forEach((b) => b.addEventListener("click", onMode(b)));
    const onGo = () => {
      if (runB) {
        stop();
        return;
      }
      runB = true;
      (go.firstChild as Text).textContent = "Stop ";
      const T0 = Date.now();
      const seq = (
        [
          ["Breathe in", pat[0], 1, 1.08],
          ["Hold", pat[1], 1, 1.08],
          ["Breathe out slowly", pat[2], 0.62, 0.86],
        ] as [string, number, number, number][]
      ).filter((s) => s[1] > 0);
      let i = 0,
        n = 0;
      const stepF = () => {
        if (!runB) return;
        const el2 = (Date.now() - T0) / 1000;
        if (el2 >= 60) {
          stop();
          bT.textContent = "Well done";
          bS.textContent = n + " slow breaths";
          return;
        }
        const s = seq[i];
        bT.textContent = s[0];
        bS.textContent = s[1] + " seconds";
        orb.style.transitionDuration = s[1] + "s";
        orb.style.setProperty("--o", String(s[2]));
        lu.style.transitionDuration = s[1] + "s";
        lu.style.setProperty("--l", String(s[3]));
        ring.setAttribute(
          "stroke-dasharray",
          Math.min(1, el2 / 60).toFixed(3) + " 1",
        );
        i++;
        if (i >= seq.length) {
          i = 0;
          n++;
        }
        timer = setTimeout(stepF, s[1] * 1000);
      };
      stepF();
    };
    go.addEventListener("click", onGo);

    let tick = false;
    const onScroll = () => {
      tick = false;
      loopUpd(innerHeight);
    };
    const onScrollEvt = () => {
      if (!tick) {
        tick = true;
        requestAnimationFrame(onScroll);
      }
    };
    window.addEventListener("scroll", onScrollEvt, { passive: true });
    onScroll();

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      stop();
      window.removeEventListener("scroll", onScrollEvt);
    };
  }, []);

  return (
    <div className="dp dp-ml dp-dpx" ref={root}>
      <section className="ph">
        <div className="w">
          <div className="ph-g">
            <div className="rvg">
              <span className="eyebrow rv">
                Both doctors · Only under one roof
              </span>
              <h1>
                <span className="ln">
                  <span>When breathing</span>
                </span>
                <span className="ln">
                  <span>and worry</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">feed each other.</span>
                  </span>
                </span>
              </h1>
              <p className="answer rv d1">
                Feeling short of breath is frightening, and fear changes how you
                breathe. For many people with <b>asthma, COPD or panic</b>, the
                two become a loop. At Hoping Horizons,{" "}
                <b>
                  a psychiatrist and a lung specialist work in the same clinic,
                  as equals
                </b>
                , so both sides are checked and treated together.
              </p>
              <div className="ph-acts rv d2">
                <Link className="btn b-amber" href={BOOK}>
                  Book with both doctors <span className="ar">{ARR}</span>
                </Link>
                <a className="btn b-line" href="#breathe">
                  Try a calming breath
                </a>
              </div>
            </div>
            <div className="mh-art rv d1" aria-hidden="true">
              <svg viewBox="0 0 600 600">
                <path
                  id="inf"
                  className="loop"
                  d="M300 300 C380 180 540 180 540 300 S380 420 300 300 S60 180 60 300 S220 420 300 300Z"
                />
                <path
                  className="loop2"
                  id="inf2"
                  pathLength="1"
                  d="M300 300 C380 180 540 180 540 300 S380 420 300 300 S60 180 60 300 S220 420 300 300Z"
                />
                <svg
                  x="105"
                  y="245"
                  width="110"
                  height="92"
                  viewBox="-10 -10 260 220"
                  className="sym"
                >
                  <use
                    href="#sy-brain"
                    className="ill"
                    id="hB"
                    style={{ "--sw": "9" } as React.CSSProperties}
                  />
                </svg>
                <svg
                  x="386"
                  y="240"
                  width="110"
                  height="102"
                  viewBox="-10 -10 260 240"
                  className="sym"
                >
                  <use
                    href="#sy-lungs"
                    className="ill"
                    id="hL"
                    style={
                      { "--sw": "9", "--airw": "7" } as React.CSSProperties
                    }
                  />
                </svg>
                <circle className="dot" id="hDot" r="12" cx="300" cy="300" />
              </svg>
              <div className="mh-chip c1">
                <img loading="lazy" src={PALLAVI} alt="" />
                <span>
                  Dr. Pallavi<small>For the mind</small>
                </span>
              </div>
              <div className="mh-chip c2">
                <img loading="lazy" src={ANISH} alt="" />
                <span>
                  Dr. Anish<small>For the lungs</small>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ padding: "90px 0 110px" }}>
        <div className="w sh" style={{ margin: "0" }}>
          <div className="rvg">
            <span className="eyebrow rv">Why it matters</span>
            <h2 className="h2" style={{ marginTop: "16px" }}>
              <span className="ln">
                <span>Half a story is</span>
              </span>
              <span className="ln">
                <span>
                  <span className="it">easy to miss.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="lede rv d1">
            Anxiety and low mood are common in people living with long-term lung
            conditions, and panic can feel exactly like a breathing problem.
            When only one side is treated, the other keeps pulling you back.
            Seeing both doctors means nothing gets missed.
          </p>
          <p className="lp-note rv d2">
            <a
              href="https://doi.org/10.1007/s12098-021-03661-4"
              target="_blank"
              rel="noreferrer"
            >
              Dr. Pallavi&apos;s MD research at AIIMS studied mental health and
              behaviour in children and teenagers with asthma.
            </a>
          </p>
        </div>
      </section>

      <section className="lp2" id="loop">
        <div className="lp2-pin">
          <div className="w lp2-g">
            <div>
              <span className="eyebrow">How the loop works</span>
              <h2 className="h2">
                One breath, <span className="it">two systems.</span>
              </h2>
              <div className="lp2-steps" id="lSteps">
                <div className="on">
                  <small>01 · Either side</small>
                  <h3>It can start in the lungs or in the mind</h3>
                  <p>
                    Asthma, COPD or an infection can narrow the airways. Anxiety
                    or panic can make breathing feel tight even with healthy
                    lungs. Either way, the body notices.
                  </p>
                </div>
                <div>
                  <small>02 · The mind</small>
                  <h3>The brain sounds the alarm</h3>
                  <p>
                    Breathlessness reads as danger. Heart rate climbs, thoughts
                    race and a sense that something is wrong takes over.
                  </p>
                </div>
                <div>
                  <small>03 · The breath</small>
                  <h3>Breathing speeds up</h3>
                  <p>
                    Fear makes breaths faster and shallower, using the top of
                    the chest. Air gets trapped and each breath does less.
                  </p>
                </div>
                <div>
                  <small>04 · The loop</small>
                  <h3>So you feel even more breathless</h3>
                  <p>
                    Which brings more fear. Over weeks, people start avoiding
                    stairs, walks and outings, and the lungs get weaker from
                    doing less.
                  </p>
                </div>
                <div>
                  <small>05 · Breaking it</small>
                  <h3>Treat both sides, together</h3>
                  <p>
                    The right inhaler opens the airways. Breathing skills, CBT
                    and sometimes medicine calm the alarm. One plan, from two
                    doctors who talk to each other.
                  </p>
                </div>
              </div>
              <div className="lp2-dots" id="lDots">
                <i className="on"></i>
                <i></i>
                <i></i>
                <i></i>
                <i></i>
              </div>
            </div>
            <div className="lp2-art" aria-hidden="true">
              <svg viewBox="0 0 600 600">
                <circle className="ringc" cx="300" cy="300" r="210" />
                <circle
                  className="ringA"
                  id="ringA"
                  cx="300"
                  cy="300"
                  r="210"
                  pathLength="1"
                  strokeDasharray="0 1"
                  transform="rotate(-90 300 300)"
                />
                <circle
                  className="core"
                  id="core"
                  cx="300"
                  cy="300"
                  r="120"
                  style={{ transform: "scale(0)" }}
                />
                <text className="coreT" id="coreT" x="300" y="296">
                  One plan
                </text>
                <text
                  className="coreT"
                  id="coreT2"
                  x="300"
                  y="322"
                  style={{ fontWeight: "400", fontSize: "16px" }}
                >
                  two doctors
                </text>
                <g className="nd" transform="translate(300 90)">
                  <circle r="34" />
                  <path
                    className="ic"
                    d="M0 -14v10M-4 -2c-6-2-12 4-12 12 0 6 3 9 7 8 4 0 5-4 5-8v-12M4 -2c6-2 12 4 12 12 0 6-3 9-7 8-4 0-5-4-5-8v-12"
                  />
                  <text x="0" y="-48" textAnchor="middle">
                    Tight chest
                  </text>
                </g>
                <g className="nd" transform="translate(510 300)">
                  <circle r="34" />
                  <path
                    className="ic"
                    d="M0 -16l3 10h10l-8 6 3 10-8-6-8 6 3-10-8-6h10z"
                  />
                  <text x="0" y="58" textAnchor="middle">
                    Alarm
                  </text>
                </g>
                <g className="nd" transform="translate(300 510)">
                  <circle r="34" />
                  <path
                    className="ic"
                    d="M-16 -6h20a5 5 0 1 0-5-5M-16 2h26a5 5 0 1 1-5 5M-16 10h12"
                  />
                  <text x="0" y="62" textAnchor="middle">
                    Fast, shallow breaths
                  </text>
                </g>
                <g className="nd" transform="translate(90 300)">
                  <circle r="34" />
                  <path
                    className="ic"
                    d="M-12 -12a17 17 0 1 1 0 24M-12 -12v-8M-12 -12h8"
                  />
                  <text x="0" y="58" textAnchor="middle">
                    More breathless
                  </text>
                </g>
                <circle className="rdot" id="rdot" r="10" cx="300" cy="90" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      <WhoLooksAfter kicker="eyebrow" className="wlw-ml" showFact={false} />

      <section className="sec" id="clues">
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Lungs, nerves, or both?</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Clues worth</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">mentioning.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              These are patterns, not a test. Only a doctor can tell what is
              going on, and often the honest answer is both.
            </p>
          </div>
          <div className="cl">
            <div className="a rv">
              <span className="sy">
                <svg viewBox="-10 -10 260 240">
                  <use
                    href="#sy-lungs"
                    style={
                      {
                        fill: "none",
                        stroke: "var(--ink)",
                        strokeWidth: "9",
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        "--airw": "7",
                      } as React.CSSProperties
                    }
                  />
                </svg>
              </span>
              <small>Often points to the lungs</small>
              <h3>Lung clues</h3>
              <ul>
                <li>Wheeze, or a whistling chest</li>
                <li>Cough, with or without phlegm</li>
                <li>Breathless with effort, at a fairly steady level</li>
                <li>Worse with dust, smoke, cold air or infections</li>
              </ul>
            </div>
            <div className="b rv d1">
              <span className="sy">
                <svg viewBox="-10 -10 260 220">
                  <use
                    href="#sy-brain"
                    style={{
                      fill: "none",
                      stroke: "var(--ink)",
                      strokeWidth: "9",
                      strokeLinecap: "round",
                      strokeLinejoin: "round",
                    }}
                  />
                </svg>
              </span>
              <small>Often points to panic</small>
              <h3>Panic clues</h3>
              <ul>
                <li>Comes on suddenly, even at rest</li>
                <li>Peaks within about 10 minutes</li>
                <li>Tingling fingers or lips, dizziness</li>
                <li>A strong fear something terrible is happening</li>
              </ul>
            </div>
            <div className="c rv d2">
              <span className="duo" style={{ display: "flex" }}>
                <img
                  loading="lazy"
                  src={PALLAVI}
                  alt=""
                  style={{
                    width: "54px",
                    height: "54px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "3px solid var(--night)",
                  }}
                />
                <img
                  loading="lazy"
                  src={ANISH}
                  alt=""
                  style={{
                    width: "54px",
                    height: "54px",
                    borderRadius: "50%",
                    objectFit: "cover",
                    border: "3px solid var(--night)",
                    marginLeft: "-14px",
                  }}
                />
              </span>
              <small>A sign to see both</small>
              <h3>Both together</h3>
              <ul>
                <li>A lung condition and panic attacks</li>
                <li>Inhaler used often, but it does not settle the fear</li>
                <li>Avoiding walks or outings because of breathlessness</li>
                <li>Low mood or poor sleep since a lung diagnosis</li>
              </ul>
            </div>
          </div>
          <p className="cl-note rv">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#C62828"
              strokeWidth="2.2"
              strokeLinecap="round"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v6M12 16.5v.5" />
            </svg>
            New chest pain, fainting or blue lips are never &quot;just
            anxiety&quot;. Call 112 or 108.
          </p>
        </div>
      </section>

      <section className="sec" id="breathe" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="bt">
            <div className="rv">
              <span className="eyebrow">Try it now</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                Breathe out <span className="it">longer</span> than you breathe
                in.
              </h2>
              <p className="lede" style={{ marginTop: "16px" }}>
                A longer out-breath tells the body it is safe, and helps empty
                trapped air. Both doctors teach versions of this.
              </p>
              <div className="bt-modes" id="btModes">
                <button type="button" aria-pressed="true" data-p="4,0,6">
                  Calm breath<small>In 4, out 6</small>
                </button>
                <button type="button" aria-pressed="false" data-p="2,0,4">
                  Pursed-lip breath
                  <small>In 2, out 4, lips like blowing a candle</small>
                </button>
                <button type="button" aria-pressed="false" data-p="4,4,6">
                  Steady box<small>In 4, hold 4, out 6</small>
                </button>
              </div>
              <div className="bt-acts">
                <button className="btn b-amber" type="button" id="btGo">
                  Start one minute <span className="ar">{ARR}</span>
                </button>
              </div>
              <small className="n">
                If breathing exercises make you dizzy, stop and breathe
                normally. Not a treatment for an attack: use your reliever
                inhaler and get help if needed.
              </small>
            </div>
            <div className="bt-stage rv d1" aria-live="polite">
              <svg className="ringS" viewBox="0 0 200 200">
                <circle className="tr0" cx="100" cy="100" r="94" />
                <circle
                  className="tr1"
                  id="btRing"
                  cx="100"
                  cy="100"
                  r="94"
                  pathLength="1"
                  strokeDasharray="0 1"
                />
              </svg>
              <div className="bt-orb" id="btOrb"></div>
              <div className="bt-lungs" id="btLungs">
                <svg viewBox="-10 -10 260 240">
                  <use
                    href="#sy-lungs"
                    style={
                      {
                        fill: "none",
                        stroke: "currentColor",
                        strokeWidth: "8",
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                        "--airw": "6",
                      } as React.CSSProperties
                    }
                  />
                </svg>
              </div>
              <div className="bt-txt">
                <b id="btT">Ready when you are</b>
                <span id="btS">1 minute</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w jc">
          <div className="jc-img rv">
            <img
              loading="lazy"
              src="/images/team/t-door.jpg"
              alt="Dr. Pallavi Rajhans and Dr. Anish Kumar at the clinic door"
            />
          </div>
          <div className="rvg">
            <span className="eyebrow rv">How joint care works</span>
            <h2 className="h2" style={{ marginTop: "16px" }}>
              <span className="ln">
                <span>Two doctors,</span>
              </span>
              <span className="ln">
                <span>
                  <span className="it">one conversation.</span>
                </span>
              </span>
            </h2>
            <ol className="rv d1">
              <li>
                <b>Start with either doctor</b>
                <p>
                  Whoever you see first looks for the other half of the story
                  and suggests a visit if it would help.
                </p>
              </li>
              <li>
                <b>Lungs checked properly</b>
                <p>
                  Dr. Anish examines your chest and arranges breathing tests
                  where needed, so you know what your lungs can do.
                </p>
              </li>
              <li>
                <b>The alarm calmed</b>
                <p>
                  Dr. Pallavi helps with panic, worry, low mood and sleep
                  through skills, CBT and medicine when needed, chosen to suit
                  your lungs.
                </p>
              </li>
              <li>
                <b>One shared plan, with your consent</b>
                <p>
                  Medicines are checked against each other, and both doctors
                  follow the same plan.
                </p>
              </li>
            </ol>
            <div className="acts rv d2">
              <Link className="btn b-amber" href={BOOK}>
                Book with both <span className="ar">{ARR}</span>
              </Link>
              <Link className="btn b-line" href="/quit-smoking/">
                Quit smoking with both
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="faq" style={{ paddingTop: "0" }}>
        <div className="w fq">
          <h2 className="h2 rv">
            Questions about <span className="it">joint care</span>
          </h2>
          <div className="rv d1">
            <details open>
              <summary>
                Does seeing a psychiatrist mean my breathlessness is &quot;in my
                head&quot;?<i></i>
              </summary>
              <p>
                No. The breathlessness is real. Anxiety and lung conditions
                affect each other through the body, and treating both usually
                helps more than treating one.
              </p>
            </details>
            <details>
              <summary>
                Can I see both doctors on the same day?<i></i>
              </summary>
              <p>Often, yes, when both are in clinic. Tell us when you book.</p>
            </details>
            <details>
              <summary>
                Are anxiety medicines safe with my lung condition?<i></i>
              </summary>
              <p>
                Some are better suited than others. That is exactly why the two
                doctors check your medicines together before anything is
                started.
              </p>
            </details>
            <details>
              <summary>
                I had COVID and still feel breathless and anxious. Is this for
                me?<i></i>
              </summary>
              <p>
                Yes. Lingering breathlessness after an infection deserves a lung
                check, and the worry and poor sleep that often come with it can
                be treated too.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="sec" id="book" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="urgent rv">
            <div>
              <h2>When to get help now</h2>
              <ul>
                <li>
                  Sudden severe breathlessness, blue lips, chest pain or
                  fainting
                </li>
                <li>
                  An asthma attack where the reliever inhaler is not helping
                </li>
                <li>Thoughts of harming yourself or ending your life</li>
              </ul>
              <p
                style={{
                  marginTop: "12px",
                  color: "#5B1C1C",
                  fontSize: "14px",
                }}
              >
                We are an outpatient clinic and cannot offer emergency care.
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
          <div className="cta rv" style={{ marginTop: "40px" }}>
            <h2>
              Treat the whole <span className="it">breath.</span>
            </h2>
            <div>
              <p>
                Call or WhatsApp and say you would like to see both doctors.
                {ctaHours()}
              </p>
              <div className="acts">
                <Link className="btn b-amber" href={BOOK}>
                  Book with both doctors <span className="ar">{ARR}</span>
                </Link>
                <a className="btn b-line" href={TEL}>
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
