"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { hoursSentence } from "@/lib/hours";
import { IMAGES } from "@/lib/images";
import { siteConfig } from "@/lib/site-config";

// First visit — ported from hoping-horizons-first-visit.html (visit-src.html).

const BOOK = "/book/";
const TEL = `tel:${siteConfig.phone.e164}`;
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

export function VisitPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const $ = (s: string, r: ParentNode = el) =>
      r.querySelector(s) as HTMLElement;
    const $$ = (s: string, r: ParentNode = el) =>
      [...r.querySelectorAll(s)] as HTMLElement[];
    const offs: (() => void)[] = [];
    const on = (t: EventTarget, ev: string, f: EventListener) => {
      t.addEventListener(ev, f);
      offs.push(() => t.removeEventListener(ev, f));
    };

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.1 },
    );
    $$(".rv,.rvg").forEach((x) => io.observe(x));

    /* clock ticks */
    const tg = $("#ticks") as unknown as SVGGElement,
      ns = "http://www.w3.org/2000/svg";
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 2 * Math.PI - Math.PI / 2,
        big = i % 5 === 0,
        r1 = big ? 160 : 168;
      const l = document.createElementNS(ns, "line");
      l.setAttribute("x1", String(200 + r1 * Math.cos(a)));
      l.setAttribute("y1", String(200 + r1 * Math.sin(a)));
      l.setAttribute("x2", String(200 + 176 * Math.cos(a)));
      l.setAttribute("y2", String(200 + 176 * Math.sin(a)));
      l.setAttribute("class", "tk" + (big ? " b" : ""));
      tg.appendChild(l);
    }
    const arc = $("#arc") as unknown as SVGPathElement,
      hand = $("#hand") as unknown as SVGLineElement,
      ckM = $("#ckM"),
      ckL = $("#ckL");
    let cur = 0,
      shown = 0;
    const setM = (m: number) => {
      const f = Math.min(0.9999, m / 60),
        a = f * 2 * Math.PI - Math.PI / 2,
        R = 140;
      arc.setAttribute(
        "d",
        f <= 0
          ? ""
          : "M200 60 A" +
              R +
              " " +
              R +
              " 0 " +
              (f > 0.5 ? 1 : 0) +
              " 1 " +
              (200 + R * Math.cos(a)).toFixed(1) +
              " " +
              (200 + R * Math.sin(a)).toFixed(1),
      );
      hand.setAttribute("x2", (200 + 120 * Math.cos(a)).toFixed(1));
      hand.setAttribute("y2", (200 + 120 * Math.sin(a)).toFixed(1));
      ckM.textContent = Math.round(m) + " min";
    };
    const lis = $$("#cks>li");
    const so = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            lis.forEach((l) => l.classList.toggle("on", l === e.target));
            cur = +(e.target as HTMLElement).dataset.m!;
            ckL.textContent = (e.target as HTMLElement).dataset.l!;
          }
        }),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    lis.forEach((l) => so.observe(l));
    let raf = 0,
      live = true;
    const tickF = () => {
      if (!live) return;
      shown += (cur - shown) * 0.08;
      setM(shown);
      raf = requestAnimationFrame(tickF);
    };
    tickF();

    /* checklist */
    const tabs = $$(".tabs2 button"),
      lists = $$(".cl2"),
      cnt = $("#cnt b");
    const count = () => {
      const l = lists.filter((x) => x.classList.contains("on"))[0];
      cnt.textContent = String(l.querySelectorAll("input:checked").length);
    };
    tabs.forEach((b, i) =>
      on(b, "click", () => {
        tabs.forEach((x, k) =>
          x.setAttribute("aria-selected", String(k === i)),
        );
        lists.forEach((l, k) => l.classList.toggle("on", k === i));
        count();
      }),
    );
    $$(".cl2 input").forEach((c) => on(c, "change", count));

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      offs.forEach((f) => f());
      io.disconnect();
      so.disconnect();
    };
  }, []);

  return (
    <div className="dp dp-visit dp-dpx" ref={root}>
      <section className="vh">
        <div className="w">
          <div className="vh-g">
            <div className="rvg">
              <span className="eyebrow rv">Your first visit</span>
              <h1>
                <span className="ln">
                  <span>Nothing rushed.</span>
                </span>
                <span className="ln">
                  <span>
                    Nothing <span className="it">hidden.</span>
                  </span>
                </span>
              </h1>
              <p className="lede rv d1">
                A first visit takes 30 to 60 minutes with one doctor, in a quiet
                room. Here is exactly what happens, from the moment you book to
                your first follow-up.
              </p>
              <div className="vh-badges rv d2">
                <div>
                  <small>First visit</small>
                  <b>30 to 60 min</b>
                </div>
                <div>
                  <small>Follow-ups</small>
                  <b>15 to 20 min</b>
                </div>
                <div>
                  <small>Languages</small>
                  <b>{siteConfig.languages.join(", ")}</b>
                </div>
              </div>
              <div className="ph-acts rv d3">
                <Link className="btn b-amber" href={BOOK}>
                  Book a visit <span className="ar">{ARR}</span>
                </Link>
                <a className="btn b-line" href="#bring">
                  What to bring
                </a>
              </div>
            </div>
            <div className="vh-col rv d1">
              <div className="vh-img">
                <Image
                  src={IMAGES.consultationRoom.src}
                  alt={IMAGES.consultationRoom.alt}
                  width={IMAGES.consultationRoom.width}
                  height={IMAGES.consultationRoom.height}
                  sizes="(max-width: 1100px) 100vw, 42vw"
                  style={{
                    objectPosition: IMAGES.consultationRoom.objectPosition,
                  }}
                />
              </div>
              <p className="vh-cap">
                A quiet room, a closed door, and time to talk.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="steps">
        <div className="w ck">
          <div className="ck-l">
            <div className="clock" aria-hidden="true">
              <svg viewBox="0 0 400 400">
                <circle className="face" cx="200" cy="200" r="190" />
                <g id="ticks"></g>
                <path className="arc" id="arc" d="" />
                <line
                  className="hand"
                  id="hand"
                  x1="200"
                  y1="200"
                  x2="200"
                  y2="70"
                />
                <circle className="hub" cx="200" cy="200" r="10" />
                <text className="lbl" x="200" y="48">
                  0
                </text>
                <text className="lbl" x="362" y="206">
                  15
                </text>
                <text className="lbl" x="200" y="366">
                  30
                </text>
                <text className="lbl" x="38" y="206">
                  45
                </text>
              </svg>
              <div className="clock-read">
                <b id="ckM">0 min</b>
                <span id="ckL">Before you arrive</span>
              </div>
            </div>
            <div>
              <span className="eyebrow">Step by step</span>
              <h2 className="h2" style={{ marginTop: "14px" }}>
                What happens, <span className="it">minute by minute.</span>
              </h2>
            </div>
          </div>
          <ol className="ck-steps" id="cks">
            <li data-m="0" data-l="Before you arrive">
              <small>
                <i>01</i>Before
              </small>
              <h3>Book by phone, WhatsApp or online</h3>
              <p>
                Tell us briefly what is going on so we book the right doctor.
                You get a confirmation with the date, time and address.
              </p>
              <span className="tm">
                Reminder before your visit
              </span>
            </li>
            <li data-m="5" data-l="Arriving">
              <small>
                <i>02</i>Arrive
              </small>
              <h3>Come 10 minutes early</h3>
              <p>
                Our front desk takes your name, contact details and any reports.
                There is a short form about your health history.
              </p>
              <span className="tm">Lift to F39</span>
            </li>
            <li data-m="30" data-l="With your doctor">
              <small>
                <i>03</i>Talk
              </small>
              <h3>You talk, the doctor listens</h3>
              <p>
                What you feel, when it started, what makes it better or worse,
                and how it affects your days, sleep, work and family.
              </p>
              <ul>
                <li>You can bring someone with you</li>
                <li>Part of the visit can be just you and the doctor</li>
              </ul>
            </li>
            <li data-m="42" data-l="Checking">
              <small>
                <i>04</i>Check
              </small>
              <h3>An examination, if needed</h3>
              <p>
                For lung visits, a chest examination and a look at X-rays or
                scans. For mind visits, sometimes a blood pressure check or
                blood tests to rule out causes like thyroid problems.
              </p>
            </li>
            <li data-m="55" data-l="Your plan">
              <small>
                <i>05</i>Plan
              </small>
              <h3>A plan in plain words</h3>
              <p>
                What is likely going on, what can help and the choices you have.
                Medicines, if any, are explained with side effects and how long
                they may be needed. You decide together.
              </p>
            </li>
            <li data-m="60" data-l="After">
              <small>
                <i>06</i>After
              </small>
              <h3>Follow-up and support</h3>
              <p>
                A follow-up date, usually within 2 to 6 weeks. Prescriptions and
                test advice in writing. Follow-ups take 15 to 20 minutes, and
                therapy sessions 45 to 50.
              </p>
              <span className="tm">
                Online follow-ups
              </span>
            </li>
          </ol>
        </div>
      </section>

      <section className="sec" id="bring" style={{ paddingTop: "0" }}>
        <div className="w br2">
          <div className="rv">
            <span className="eyebrow">What to bring</span>
            <h2 className="h2" style={{ marginTop: "16px", color: "#fff" }}>
              Tick it off <span className="it">as you pack.</span>
            </h2>
            <p className="lede" style={{ marginTop: "16px" }}>
              Your list stays on this page only. Nothing is saved or sent.
            </p>
            <p className="cnt" id="cnt">
              <b>0</b> of 6 packed
            </p>
          </div>
          <div className="rv d1">
            <div className="tabs2" role="tablist">
              <button type="button" role="tab" aria-selected="true">
                Mind visit
              </button>
              <button type="button" role="tab" aria-selected="false">
                Lung visit
              </button>
            </div>
            <ul className="cl2 on">
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Your medicines</b>
                    <small>The strips or a photo, including supplements</small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Old prescriptions and reports</b>
                    <small>
                      Any past psychiatry, therapy or hospital notes
                    </small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Recent blood tests</b>
                    <small>
                      Especially thyroid, sugar and vitamin levels, if you have
                      them
                    </small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>A few notes</b>
                    <small>When it started, what sets it off, what helps</small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Someone you trust</b>
                    <small>Optional, and you can talk alone too</small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Your questions</b>
                    <small>Write them down so nothing is forgotten</small>
                  </span>
                </label>
              </li>
            </ul>
            <ul className="cl2">
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Every inhaler you use</b>
                    <small>So we can check your technique</small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Chest X-rays and CT scans</b>
                    <small>
                      The actual films or the CD, not the report alone
                    </small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Breathing test results</b>
                    <small>
                      Spirometry or PFT reports, if you have had them
                    </small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>All your medicines</b>
                    <small>
                      Including tablets for blood pressure, heart and sugar
                    </small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>A sleep diary</b>
                    <small>
                      For snoring or daytime tiredness, or ask your partner what
                      they notice
                    </small>
                  </span>
                </label>
              </li>
              <li>
                <label>
                  <input type="checkbox" />
                  <span>
                    <b>Your questions</b>
                    <small>Write them down so nothing is forgotten</small>
                  </span>
                </label>
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Good to know</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>The practical</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">bits.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Payment, privacy and access. Items marked with a yellow chip are
              being confirmed with the clinic.
            </p>
          </div>
          <div className="pc4">
            <div className="rv">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="6" y="12" width="36" height="26" rx="6" />
                <path d="M6 20h36M14 30h8" />
              </svg>
              <h3>Payment</h3>
              <p>
                Pay at the clinic after your visit by {siteConfig.paymentModes}.
              </p>
            </div>
            <div className="rv d1">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="12" y="22" width="24" height="18" rx="5" />
                <path d="M17 22v-5a7 7 0 0 1 14 0v5" />
              </svg>
              <h3>Privacy</h3>
              <p>
                Everything you share is confidential. Mental health records are
                protected under the Mental Healthcare Act, 2017.
              </p>
            </div>
            <div className="rv d2">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M24 6v12M18 12h12" />
                <path d="M10 42l6-16h16l6 16" />
              </svg>
              <h3>Changing a booking</h3>
              <p>
                Call or WhatsApp at least a few hours ahead so someone else can
                take the slot.
              </p>
            </div>
            <div className="rv d3">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="24" cy="10" r="4" />
                <path d="M24 16v12h10l4 10M24 22h-8" />
                <path d="M18 30a10 10 0 1 0 12 10" />
              </svg>
              <h3>Access</h3>
              <p>
                Lift and parking at Doctors Plaza. Tell us if you need help
                getting in.
              </p>
              <p className="towns">
                Easy to reach from Kalkaji, Nehru Place, Govindpuri, Greater
                Kailash, Lajpat Nagar and across Delhi NCR.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="faq" style={{ paddingTop: "0" }}>
        <div className="w fq">
          <h2 className="h2 rv">
            First visit <span className="it">questions</span>
          </h2>
          <div className="rv d1">
            <details open>
              <summary>
                Will I be given medicine at my first visit?<i></i>
              </summary>
              <p>
                Not always. Many people start with therapy, skills or tests. If
                medicine could help, the doctor explains the options and you
                decide together.
              </p>
            </details>
            <details>
              <summary>
                Can I bring a family member?<i></i>
              </summary>
              <p>
                Yes. They can join for all of the visit or part of it. Some of
                the conversation may be just you and the doctor.
              </p>
            </details>
            <details>
              <summary>
                I feel nervous about coming. Is that normal?<i></i>
              </summary>
              <p>
                Very. Many people feel that way before a first visit, especially
                to a psychiatrist. You only share what you are ready to, and you
                can say you feel nervous. It helps.
              </p>
            </details>
            <details>
              <summary>
                Do I need to stop eating before tests?<i></i>
              </summary>
              <p>
                Not for a first visit. If a fasting blood test is needed, we
                will tell you before the day.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="cta rv">
            <h2>
              Ready when <span className="it">you are.</span>
            </h2>
            <div>
              <p>
                Call, WhatsApp or book online. Clinic hours: {hoursSentence()}.
              </p>
              <div className="acts">
                <Link className="btn b-amber" href={BOOK}>
                  Book a visit <span className="ar">{ARR}</span>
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
