"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/brand/Logo";
import { ConfirmChip } from "@/components/ui/ConfirmChip";
import { IMAGES } from "@/lib/images";
import { siteConfig } from "@/lib/site-config";
import { useReducedMotion } from "@/lib/design-hooks";

// About — ported from hoping-horizons-about.html (about-src.html).

const BOOK = "/book/";
const TEL = `tel:${siteConfig.phone.e164}`;
const P_URL = "/doctors/dr-pallavi-rajhans/";
const A_URL = "/doctors/dr-anish-kumar/";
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

export function AboutPage() {
  const root = useRef<HTMLDivElement>(null);
  const rm = useReducedMotion();
  const rmRef = useRef(rm);
  useEffect(() => {
    rmRef.current = rm;
  }, [rm]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    rmRef.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const RM = () => rmRef.current;
    const cl = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    const sm = (t: number) => t * t * (3 - 2 * t);

    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.18, rootMargin: "0px 0px -6% 0px" },
    );
    el.querySelectorAll(".rv,.rvg,.doc-art").forEach((x) => io.observe(x));

    /* manifesto words — split text nodes into .wd spans (mirrors preview script) */
    const mf = el.querySelector("#mf") as HTMLElement;
    const split = (node: Node) => {
      Array.from(node.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const f = document.createDocumentFragment();
          (n.textContent ?? "").split(/(\s+)/).forEach((t) => {
            if (!t) return;
            if (/^\s+$/.test(t)) f.appendChild(document.createTextNode(t));
            else {
              const s = document.createElement("span");
              s.className = "wd";
              s.textContent = t;
              f.appendChild(s);
            }
          });
          node.replaceChild(f, n);
        } else if (n.nodeType === 1) split(n);
      });
    };
    split(mf);
    const wds = Array.from(mf.querySelectorAll(".wd"));
    const hls = Array.from(mf.querySelectorAll(".hl"));

    /* counters */
    const cnts = Array.from(el.querySelectorAll<HTMLElement>(".cnt"));
    let cntDone = false;
    let raf = 0;
    const cio = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting && !cntDone) {
          cntDone = true;
          const t0 = performance.now();
          const tk = (t: number) => {
            const k = Math.min(1, (t - t0) / 1400),
              e = 1 - Math.pow(1 - k, 3);
            cnts.forEach((c) => {
              c.textContent = String(Math.round(e * +(c.dataset.to ?? "0")));
            });
            if (k < 1) raf = requestAnimationFrame(tk);
          };
          tk(t0);
        }
      },
      { threshold: 0.4 },
    );
    cio.observe(el.querySelector("#facts") as HTMLElement);

    const rev = el.querySelector("#reveal") as HTMLElement;
    const mask = el.querySelector("#mask") as HTMLElement;
    const nm = el.querySelector("#nm") as HTMLElement;
    const nmL = Array.from(el.querySelectorAll("#nmList li"));
    const pr = el.querySelector("#pr") as HTMLElement;
    const prT = el.querySelector("#prT") as HTMLElement;
    const prB = el.querySelector("#prB") as HTMLElement;
    const prN = el.querySelector("#prN") as HTMLElement;
    const tls = Array.from(el.querySelectorAll<HTMLElement>("[data-tl]"));
    const arches = Array.from(
      el.querySelectorAll<HTMLElement>(".doc-arch img"),
    );
    const insets = Array.from(el.querySelectorAll<HTMLElement>("[data-dy]"));
    const cta = el.querySelector("#ctaBox") as HTMLElement;
    const mob = () => innerWidth <= 760;

    let live = true;
    const frame = () => {
      if (!live) return;
      const vh = innerHeight;
      /* hero reveal */
      const r = rev.getBoundingClientRect(),
        p = cl(-r.top / (r.height - vh + 84), 0, 1);
      let e = sm(cl(p / 0.75, 0, 1));
      if (RM()) e = 1;
      mask.style.setProperty("--r", ((1 - e) * 12).toFixed(2));
      mask.style.setProperty("--rx", ((1 - e) * (mob() ? 5 : 12)).toFixed(2));
      mask.style.setProperty("--rr", ((1 - e) * 44).toFixed(1));
      mask.style.setProperty("--k", e.toFixed(3));
      rev.style.setProperty("--t", cl((p - 0.6) / 0.25, 0, 1).toFixed(3));
      /* manifesto */
      const mr = mf.getBoundingClientRect();
      const mp = cl((vh * 0.82 - mr.top) / (mr.height + vh * 0.25), 0, 1);
      const n = Math.round(mp * wds.length);
      wds.forEach((w, i) => w.classList.toggle("on", RM() || i < n));
      hls.forEach((h) => {
        const l = h.querySelectorAll(".wd");
        h.classList.toggle(
          "on",
          !!(l.length && l[l.length - 1].classList.contains("on")),
        );
      });
      /* name */
      const nr = nm.getBoundingClientRect(),
        np = cl(-nr.top / (nr.height - vh), 0, 1);
      nm.style.setProperty(
        "--m",
        (RM() ? 1 : sm(cl(np / 0.35, 0, 1))).toFixed(3),
      );
      const ni = Math.min(2, Math.floor(cl((np - 0.15) / 0.8, 0, 0.999) * 3));
      nmL.forEach((li, i) => li.classList.toggle("on", i === ni));
      /* founders */
      arches.forEach((im) => {
        const b = (im.parentNode as HTMLElement).getBoundingClientRect();
        im.style.setProperty(
          "--py",
          (((vh - b.top) / (vh + b.height)) * 60).toFixed(1),
        );
      });
      insets.forEach((f) => {
        const b = f.getBoundingClientRect();
        f.style.setProperty(
          "--dy",
          ((vh / 2 - (b.top + b.height / 2)) * 0.12).toFixed(1),
        );
      });
      tls.forEach((ol) => {
        const b = ol.getBoundingClientRect();
        const f = cl((vh * 0.7 - b.top) / b.height, 0, 1);
        ol.style.setProperty("--f", f.toFixed(3));
        Array.from(ol.children).forEach((li, i, a) =>
          li.classList.toggle("on", f >= i / (a.length - 1 || 1) - 0.02),
        );
      });
      /* principles */
      if (!mob()) {
        const pr_ = pr.getBoundingClientRect(),
          pp = cl(-pr_.top / (pr_.height - vh), 0, 1);
        const max =
          prT.scrollWidth -
          innerWidth +
          Math.max(32, (innerWidth - 1320) / 2 + 32);
        prT.style.transform =
          "translate3d(" + (-pp * max).toFixed(1) + "px,0,0)";
        prB.style.setProperty("--p", pp.toFixed(4));
        prN.textContent = "0" + Math.min(5, 1 + Math.floor(pp * 4.999));
      }
      /* cta */
      const cb = cta.getBoundingClientRect();
      cta.style.setProperty("--cs", cl(cb.top / vh, -1, 1).toFixed(3));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    return () => {
      live = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      cio.disconnect();
    };
  }, []);

  return (
    <div className="dp dp-about" ref={root}>
      {/* 1. HERO */}
      <section className="ab-hero" aria-labelledby="h1">
        <div className="w">
          <div className="ab-top rvg">
            <div>
              <span className="eyebrow rv">About Hoping Horizons</span>
              <h1 id="h1">
                <span className="ln">
                  <span>Two doctors.</span>
                </span>
                <span className="ln">
                  <span>
                    One <span className="it">horizon.</span>
                  </span>
                </span>
              </h1>
            </div>
            <div className="rv d2">
              <p className="lede">
                A small specialist clinic in East of Kailash, New Delhi. A
                psychiatrist and a chest physician work under one roof, because
                how you feel and how you breathe are often part of the same
                story.
              </p>
              <div className="ab-meta">
                <span>
                  Founded <ConfirmChip>year</ConfirmChip>
                </span>
                <span>Psychiatry and pulmonology</span>
                <span>Outpatient clinic</span>
              </div>
            </div>
          </div>
        </div>
        <div className="reveal" id="reveal">
          <div className="stk">
            <div className="mask" id="mask">
              <img
                src="/images/team/t-duo.jpg"
                alt="Dr. Pallavi Rajhans and Dr. Anish Kumar at the clinic"
                fetchPriority="high"
              />
            </div>
            <div className="pinlab k1">
              <img loading="lazy" src={PALLAVI} alt="" />
              <span>
                <small>Psychiatry</small>
                <b>Dr. Pallavi Rajhans</b>
              </span>
            </div>
            <div className="pinlab k2">
              <img loading="lazy" src={ANISH} alt="" />
              <span>
                <small>Pulmonology</small>
                <b>Dr. Anish Kumar</b>
              </span>
            </div>
            <div className="rv-words">
              <p className="tag">
                <b>Bridging health</b>and hope.
              </p>
              <p>
                The words under our logo are the brief for everything we do:
                specialist care that is careful, unhurried and kind.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. MANIFESTO */}
      <section className="mf" aria-label="Why we exist">
        <div className="w">
          <div className="mf-k">
            <span className="eyebrow">Why we exist</span>
          </div>
          <div>
            <p className="mf-text" id="mf">
              Breathlessness can bring on worry. Worry can tighten the chest.
              Most clinics see <span className="hl">one half</span> of that
              story. Here, a psychiatrist and a chest physician work side by
              side, so <span className="it">both halves</span> are heard, in one
              place, with <span className="hl">one plan.</span>
            </p>
            <div className="facts" id="facts">
              <div>
                <b>
                  <span className="cnt" data-to="2">
                    0
                  </span>
                </b>
                <span>
                  specialists, each trained at a national institute in New Delhi
                </span>
              </div>
              <div>
                <b>
                  <span className="cnt" data-to="1">
                    0
                  </span>
                </b>
                <span>front desk, one address, one set of records</span>
              </div>
              <div>
                <b>
                  <span className="cnt" data-to="40">
                    0
                  </span>
                  <span className="it"> min</span>
                </b>
                <span>
                  up to, for a first psychiatry visit, so nothing is rushed
                </span>
              </div>
              <div>
                <b>
                  <span className="cnt" data-to="6">
                    0
                  </span>
                  <span className="it"> days</span>
                </b>
                <span>a week of OPD hours, Monday to Saturday</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. THE NAME */}
      <section className="nm" id="nm" aria-labelledby="nm-h">
        <div className="stk">
          <div className="w nm-g">
            <div className="nm-art" aria-hidden="true">
              <svg className="nm-ring" viewBox="0 0 400 400">
                <defs>
                  <path
                    id="ringP"
                    d="M200,200 m-182,0 a182,182 0 1,1 364,0 a182,182 0 1,1 -364,0"
                  />
                </defs>
                <text>
                  <textPath href="#ringP">
                    BRIDGING HEALTH AND HOPE · HOPING HORIZONS CLINIC · NEW
                    DELHI ·{" "}
                  </textPath>
                </text>
              </svg>
              <div className="nm-disc"></div>
              <div className="nm-mark">
                <Logo
                  variant="mark"
                  style={{ width: "100%", height: "100%" }}
                />
              </div>
            </div>
            <div>
              <span className="eyebrow">Behind the name</span>
              <h2 className="h2" id="nm-h" style={{ marginTop: "18px" }}>
                A sun that <span className="it">rises</span>, held in a{" "}
                <span className="it">hand</span>
              </h2>
              <ol className="nm-list" id="nmList">
                <li className="on">
                  <i>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    >
                      <circle cx="12" cy="14" r="4" />
                      <path d="M12 4v3M4.9 7.9l2 2M19.1 7.9l-2 2M3 18h18" />
                    </svg>
                  </i>
                  <h3>
                    The <span className="it">sun</span>
                  </h3>
                  <p>
                    Hope that comes back each morning, even after a hard night.
                    Recovery is rarely a straight line, and that is fine.
                  </p>
                </li>
                <li>
                  <i>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 14c3 0 5 1 7 3h5a2 2 0 0 0 0-4h-4M4 14v6M8 20h8l5-4" />
                    </svg>
                  </i>
                  <h3>
                    The <span className="it">hand</span>
                  </h3>
                  <p>
                    Care that holds steady rather than hurries: time to listen,
                    plain explanations, and a plan you understand.
                  </p>
                </li>
                <li>
                  <i>
                    <svg
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    >
                      <path d="M2 16h20M6 20h12" />
                      <path d="M7 16a5 5 0 0 1 10 0" />
                    </svg>
                  </i>
                  <h3>
                    The <span className="it">horizon</span>
                  </h3>
                  <p>
                    Where you are heading, not only where you have been. We look
                    at the whole picture, mind and body, so you can move
                    forward.
                  </p>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 4. FOUNDERS */}
      <section className="fd" aria-labelledby="fd-h">
        <div className="w">
          <div className="fd-head">
            <div>
              <span className="eyebrow rv">The doctors</span>
              <h2 className="h2 rv d1" id="fd-h" style={{ marginTop: "18px" }}>
                The same two faces, <span className="it">every visit</span>
              </h2>
            </div>
            <p className="lede rv d2">
              You see the specialist you booked, each time, and they get to know
              your story.
            </p>
          </div>

          <article className="doc" id="docP">
            <div className="doc-art rv">
              <div className="doc-sun"></div>
              <div className="doc-arch">
                <img
                  loading="lazy"
                  src="/images/doctors/p-port.jpg"
                  alt="Dr. Pallavi Rajhans"
                />
              </div>
              <figure className="doc-inset" data-dy="">
                <img
                  loading="lazy"
                  src="/images/doctors/p-speak.jpg"
                  alt="Dr. Pallavi Rajhans speaking at a professional session"
                />
                <figcaption>Teaching and speaking on psychiatry</figcaption>
              </figure>
            </div>
            <div className="doc-txt">
              <span className="role rv">Founder · Consultant Psychiatrist</span>
              <h3 className="rv d1">
                Dr. Pallavi <span className="it">Rajhans</span>
              </h3>
              <p className="rv d2">
                Trained in psychiatry at AIIMS New Delhi. Special interests in
                anxiety and mood disorders, women&apos;s mental health, and
                children and teenagers, with talking therapy alongside medicine
                when it helps.
              </p>
              <ol className="tl" data-tl="">
                <li>
                  <b>MD Psychiatry, AIIMS New Delhi</b>
                  <span>
                    Postgraduate training at the All India Institute of Medical
                    Sciences
                  </span>
                </li>
                <li>
                  <b>Senior Resident, Department of Psychiatry, AIIMS</b>
                  <span>2019 to 2022</span>
                </li>
                <li>
                  <b>Child and adolescent psychiatry</b>
                  <span>
                    Certified by IACAM, the Indian Association for Child and
                    Adolescent Mental Health
                  </span>
                </li>
                <li>
                  <b>Cognitive behavioural therapy</b>
                  <span>
                    Professional coursework, Beck Institute, Philadelphia
                  </span>
                </li>
                <li>
                  <b>Balint award, IASP, 2023</b>
                  <span>
                    Recognition from the Indian Association for Social
                    Psychiatry
                  </span>
                </li>
              </ol>
              <div className="doc-acts rv">
                <Link className="btn b-amber" href={BOOK}>
                  Book with Dr. Pallavi <span className="ar">{ARR}</span>
                </Link>
                <Link className="btn b-line" href={P_URL}>
                  Full profile
                </Link>
              </div>
            </div>
          </article>

          <article className="doc flip" id="docA">
            <div className="doc-art rv">
              <div className="doc-sun"></div>
              <div className="doc-arch">
                <img
                  loading="lazy"
                  src="/images/doctors/a-port.jpg"
                  alt="Dr. Anish Kumar"
                />
              </div>
              <figure className="doc-inset" data-dy="">
                <img
                  loading="lazy"
                  src="/images/doctors/a-xray.jpg"
                  alt="Dr. Anish Kumar explaining a chest X-ray"
                />
                <figcaption>Reports explained in plain words</figcaption>
              </figure>
            </div>
            <div className="doc-txt">
              <span className="role rv">Consultant Pulmonologist</span>
              <h3 className="rv d1">
                Dr. Anish <span className="it">Kumar</span>
              </h3>
              <p className="rv d2">
                A chest physician trained at the National Institute of
                Tuberculosis and Respiratory Diseases. He looks after asthma,
                COPD, chronic cough, TB, sleep apnoea and other lung conditions,
                with tests chosen carefully and explained clearly.
              </p>
              <ol className="tl" data-tl="">
                <li>
                  <b>DNB Respiratory Medicine, NITRD New Delhi</b>
                  <span>
                    National Institute of Tuberculosis and Respiratory Diseases
                  </span>
                </li>
                <li>
                  <b>Bronchoscopy and pleuroscopy</b>
                  <span>
                    Trained in procedures that look inside the airways and chest
                  </span>
                </li>
                <li>
                  <b>11+ years in respiratory care</b>
                  <span>Across hospital and clinic practice</span>
                </li>
                <li>
                  <b>Smoking cessation</b>
                  <span>
                    Helps people quit, alongside Dr. Pallavi for the habit and
                    cravings
                  </span>
                </li>
              </ol>
              <div className="doc-acts rv">
                <Link className="btn b-amber" href={BOOK}>
                  Book with Dr. Anish <span className="ar">{ARR}</span>
                </Link>
                <Link className="btn b-line" href={A_URL}>
                  Full profile
                </Link>
              </div>
            </div>
          </article>

          <div className="fd-psy rv">
            <span className="fd-psy-h">
              And the psychologists, in the same room
            </span>
            <div className="fd-psy-g">
              <Link className="fd-psy-i" href="/doctors/#psychologists">
                <img
                  loading="lazy"
                  src="/images/team/khushi-dua-square.jpg"
                  alt="Khushi Dua"
                />
                <span>
                  <b>Khushi Dua</b>
                  <small>Clinical Psychologist</small>
                  <small>
                    {siteConfig.psychologists.khushi.credentialLine}
                  </small>
                </span>
              </Link>
              <Link className="fd-psy-i" href="/doctors/#psychologists">
                <img
                  loading="lazy"
                  src="/images/team/avleen-kaur-square.jpg"
                  alt="Avleen Kaur"
                />
                <span>
                  <b>Avleen Kaur</b>
                  <small>Clinical Psychologist Associate</small>
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PRINCIPLES */}
      <section className="pr" id="pr" aria-labelledby="pr-h">
        <div className="stk">
          <div className="w pr-head">
            <div>
              <span className="eyebrow">How we work</span>
              <h2 className="h2" id="pr-h">
                Five promises we <span className="it">keep</span>
              </h2>
            </div>
            <div className="pr-count" aria-hidden="true">
              <b id="prN">01</b>
              <span> / 05</span>
            </div>
          </div>
          <div className="pr-track" id="prT">
            <article className="pc">
              <div className="ph">
                <img src="/images/doctors/p-conv.jpg" alt="" loading="lazy" />
              </div>
              <div className="bd">
                <span className="n">01</span>
                <h3>We listen first</h3>
                <p>
                  A first psychiatry visit runs 30 to 40 minutes and a first
                  lung visit 15 to 30, so your whole story is heard before any
                  plan.
                </p>
              </div>
            </article>
            <article className="pc">
              <div className="ph">
                <img src="/images/doctors/a-plan.jpg" alt="" loading="lazy" />
              </div>
              <div className="bd">
                <span className="n">02</span>
                <h3>Plain words, always</h3>
                <p>
                  Every diagnosis, test and medicine explained simply enough
                  that you can explain it to your family at home.
                </p>
              </div>
            </article>
            <article className="pc">
              <div className="ph">
                <img
                  src="/images/clinic/consultation-room.jpg"
                  alt=""
                  loading="lazy"
                  style={{ objectPosition: "50% 50%" }}
                />
              </div>
              <div className="bd">
                <span className="n">03</span>
                <h3>Private by default</h3>
                <p>
                  What you share stays between you and your doctor. We only
                  share with your written consent, or if someone&apos;s safety
                  is at risk.
                </p>
              </div>
            </article>
            <article className="pc">
              <div className="ph">
                <img src="/images/team/t-talk.jpg" alt="" loading="lazy" />
              </div>
              <div className="bd">
                <span className="n">04</span>
                <h3>One plan, not two</h3>
                <p>
                  When the mind and the lungs overlap, both doctors can look at
                  your care together, under one roof.
                </p>
              </div>
            </article>
            <article className="pc alert">
              <div className="nums">
                <div>
                  <b>112</b>
                  <span>Emergency</span>
                </div>
                <div>
                  <b>108</b>
                  <span>Ambulance</span>
                </div>
                <div>
                  <b>14416</b>
                  <span>Tele-MANAS, free, 24x7</span>
                </div>
              </div>
              <div className="bd">
                <span className="n">05</span>
                <h3>Honest about limits</h3>
                <p>
                  We are an outpatient clinic. We do not admit patients or run a
                  crisis service. If you need urgent help, call these numbers
                  first.
                </p>
              </div>
            </article>
          </div>
          <div className="w">
            <div className="pr-bar">
              <i id="prB"></i>
            </div>
          </div>
        </div>
      </section>

      {/* 6. INSIDE */}
      <section className="in-s" aria-labelledby="in-h">
        <div className="w">
          <div className="in-head">
            <div>
              <span className="eyebrow rv">Inside the clinic</span>
              <h2 className="h2 rv d1" id="in-h" style={{ marginTop: "18px" }}>
                Quiet rooms, <span className="it">warm light</span>
              </h2>
            </div>
            <p className="lede rv d2">
              Doctors Plaza, F39, East of Kailash. A calm, private space
              designed so a first visit feels less like a hospital and more like
              a conversation.
            </p>
          </div>
          <div className="spb" id="coll">
            <figure className="spb-t big rv">
              <div className="spb-ph">
                <Image
                  src={IMAGES.consultationRoomWide.src}
                  alt={IMAGES.consultationRoomWide.alt}
                  width={IMAGES.consultationRoomWide.width}
                  height={IMAGES.consultationRoomWide.height}
                  sizes="(max-width: 900px) 100vw, 62vw"
                  style={{
                    objectPosition: IMAGES.consultationRoomWide.objectPosition,
                  }}
                />
              </div>
              <figcaption>Dr. Pallavi&apos;s consultation room</figcaption>
            </figure>
            <figure className="spb-t tall rv d1">
              <div className="spb-ph">
                <Image
                  src={IMAGES.motherChildSpaceSquare.src}
                  alt={IMAGES.motherChildSpaceSquare.alt}
                  width={IMAGES.motherChildSpaceSquare.width}
                  height={IMAGES.motherChildSpaceSquare.height}
                  sizes="(max-width: 900px) 100vw, 34vw"
                  style={{
                    objectPosition:
                      IMAGES.motherChildSpaceSquare.objectPosition,
                  }}
                />
              </div>
              <figcaption>This is a safe space to be who you are</figcaption>
            </figure>
            <figure className="spb-t rv d2">
              <div className="spb-ph">
                <Image
                  src={IMAGES.psychotherapyRoom.src}
                  alt={IMAGES.psychotherapyRoom.alt}
                  width={IMAGES.psychotherapyRoom.width}
                  height={IMAGES.psychotherapyRoom.height}
                  sizes="(max-width: 900px) 100vw, 54vw"
                  style={{
                    objectPosition: IMAGES.psychotherapyRoom.objectPosition,
                  }}
                />
              </div>
              <figcaption>The therapy room</figcaption>
            </figure>
            <figure className="spb-t rv d3">
              <div className="spb-ph">
                <Image
                  src={IMAGES.motherChildSpaceWide.src}
                  alt={IMAGES.motherChildSpaceWide.alt}
                  width={IMAGES.motherChildSpaceWide.width}
                  height={IMAGES.motherChildSpaceWide.height}
                  sizes="(max-width: 900px) 100vw, 42vw"
                  style={{
                    objectPosition: IMAGES.motherChildSpaceWide.objectPosition,
                  }}
                />
              </div>
              <figcaption>A corner made for children</figcaption>
            </figure>
          </div>
          <p
            style={{
              marginTop: "22px",
              fontSize: "13px",
              color: "var(--grey)",
            }}
          >
            Photographs taken at the clinic. See our{" "}
            <Link href="/editorial-policy/">editorial policy</Link>.
          </p>
        </div>
      </section>

      {/* 7. BEYOND THE CLINIC */}
      <section className="bc" aria-labelledby="bc-h">
        <div className="w">
          <div className="bc-in rv">
            <figure className="bc-ph">
              <Image
                src={IMAGES.communityTrainingSession.src}
                alt={IMAGES.communityTrainingSession.alt}
                width={IMAGES.communityTrainingSession.width}
                height={IMAGES.communityTrainingSession.height}
                sizes="(max-width: 900px) 100vw, 56vw"
                style={{
                  objectPosition:
                    IMAGES.communityTrainingSession.objectPosition,
                }}
              />
            </figure>
            <div className="bc-p">
              <span className="eyebrow">Beyond the clinic</span>
              <h2 className="h2" id="bc-h" style={{ marginTop: "16px" }}>
                Mental health, <span className="it">beyond the clinic.</span>
              </h2>
              <p>
                Dr. Pallavi has trained community health workers and worked with
                NGOs including Tamana and the Aga Khan Foundation, bringing
                mental healthcare to people who might not otherwise reach a
                clinic.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CTA */}
      <section className="cta-sec" id="visit" aria-labelledby="ct-h">
        <div className="w">
          <div className="cta-box rv" id="ctaBox">
            <span className="cta-sun"></span>
            <span className="cta-sun s2"></span>
            <h2 id="ct-h">
              Start with a <span className="it">conversation.</span>
            </h2>
            <div>
              <p>
                Call, WhatsApp or book online. We will confirm your time during
                clinic phone hours.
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
          <p className="cta-note">
            Medical emergency? Call <b>108</b> or <b>112</b>. In a mental health
            crisis, call <b>Tele-MANAS 14416</b>.
          </p>
        </div>
      </section>
    </div>
  );
}
