"use client";

import { SocialLinks } from "@/components/ui/SocialLinks";
import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

import {
  ctaHours,
  nowIST,
  trackHtml,
  SCALE_LABELS,
  openStatusFor,
  statusLine,
} from "@/lib/hours";
import { siteConfig } from "@/lib/site-config";
import { ConfirmChip } from "@/components/ui/ConfirmChip";

// Doctor profile — data-fed template shared by both profiles, ported from
// doc-src.html / gendoc.py (previews: hoping-horizons-dr-pallavi.html,
// hoping-horizons-dr-anish.html).

export type DocData = {
  full: string;
  first: string;
  last: string;
  short: string; // "Dr. Pallavi"
  eyebrow: string;
  roleDeg: string;
  roleTitle: string;
  bio: ReactNode;
  pronoun: "her" | "his";
  sym: "sy-brain" | "sy-lungs";
  symvb: string;
  heroImg: string;
  heroPos: string;
  avatar: string;
  otherAvatar: string;
  otherHref: string;
  regTitle: string;
  facts: ReactNode;
  quote: ReactNode;
  trh1: string;
  trh2: string;
  trlede: string;
  trimg: string;
  timeline: ReactNode;
  exh1: string;
  exh2: string;
  exlede: string;
  expertise: ReactNode;
  also: [string, string][];
  vislede: string;
  visit: ReactNode;
  rglede: string;
  recognition: ReactNode;
  hoursnote: ReactNode;
  tgh: ReactNode;
  tgp: string;
  tgbtn: string;
  faq: ReactNode;
  urgent: string[];
  ctah: ReactNode;
  // Optional blocks (Dr. Pallavi's Nov 2026 profile content; not used on
  // Dr. Anish's page).
  regNumber?: string;
  // "appointment": no weekly chart; a by-appointment card instead.
  schedule?: "clinic" | "appointment";
  // Qualifications and registration cards, shown after the hero facts.
  credentials?: ReactNode;
  email?: { href: string; label: string };
  navLinks?: { href: string; label: string }[];
  howWorks?: ReactNode;
  trainingAside?: ReactNode;
  follow?: boolean; // "Follow Dr. Pallavi" social row under the quote
  postTraining?: ReactNode;
  exBento?: boolean;
  publications?: ReactNode;
  photoStrip?: ReactNode;
  closing?: ReactNode;
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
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

export function DocPage({ d }: { d: DocData }) {
  const root = useRef<HTMLDivElement>(null);
  const navLinks = d.navLinks ?? [
    { href: "#words", label: `In ${d.pronoun} words` },
    { href: "#training", label: "Training" },
    {
      href: "#treats",
      label: `What ${d.pronoun === "her" ? "she" : "he"} treats`,
    },
    { href: "#visit", label: "Your visit" },
    { href: "#recognition", label: "Recognition" },
    { href: "#hours", label: "Hours" },
    { href: "#faq", label: "Questions" },
  ];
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

    // hero symbol draw-in
    const sym = $("#symU");
    let symT = 0;
    if (sym && !RM) {
      sym.classList.add("off");
      symT = window.setTimeout(() => sym.classList.remove("off"), 600);
    }
    offs.push(() => clearTimeout(symT));

    // quote: split into word spans
    const q = $("#quote") as HTMLElement | null,
      wds: HTMLElement[] = [];
    if (q) {
      const split = (node: Node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const f = D.createDocumentFragment();
            (n.textContent ?? "").split(/(\s+)/).forEach((t) => {
              if (!t) return;
              if (/^\s+$/.test(t)) f.appendChild(D.createTextNode(t));
              else {
                const s = D.createElement("span");
                s.className = "wd";
                s.textContent = t;
                f.appendChild(s);
              }
            });
            node.replaceChild(f, n);
          } else split(n);
        });
      };
      if (!q.querySelector(".wd")) split(q);
      wds.push(...($$(".wd", q) as HTMLElement[]));
    }

    // week schedule + live status (IST)
    const wk = $("#wk"),
      st = $("#st"),
      stT = $("#stT");
    const renderWk = () => {
      const now = nowIST();
      if (wk)
        wk.querySelectorAll(".wk-r").forEach((r, i) => {
          r.classList.toggle("today", i === now.dow);
          const tr = r.querySelector(".tr") as HTMLElement | null;
          if (tr) tr.innerHTML = trackHtml(i, now);
        });
      if (st && stT) {
        const s = openStatusFor(now.dow, now.hr);
        st.classList.toggle("open", s.open);
        stT.textContent = statusLine(s);
      }
    };
    renderWk();
    const wkId = window.setInterval(renderWk, 60000);
    offs.push(() => clearInterval(wkId));

    // nav scroll-spy
    const links = $$("#pfNav a:not(.bk)");
    const secs = links
      .map((a) => $((a as HTMLAnchorElement).getAttribute("href") ?? ""))
      .filter(Boolean) as Element[];
    const so = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            const i = secs.indexOf(e.target);
            links.forEach((a, k) => a.classList.toggle("on", k === i));
            const a = links[i] as HTMLElement | undefined,
              par = a?.parentElement;
            if (a && par && par.scrollWidth > par.clientWidth)
              par.scrollTo({ left: a.offsetLeft - 20, behavior: "smooth" });
          }
        }),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    secs.forEach((s) => so.observe(s));
    offs.push(() => so.disconnect());

    // scroll: parallax, quote words, timeline
    const hi = $("#heroImg") as HTMLElement | null,
      tl = $("#tl2") as HTMLElement | null,
      tli = $$("#tl2 li");
    let tick = false;
    const onScroll = () => {
      tick = false;
      const y = scrollY,
        vh = innerHeight;
      if (!RM && hi)
        hi.style.setProperty("--iy", (-y * 0.08).toFixed(1) + "px");
      if (q) {
        const r = q.getBoundingClientRect(),
          p = RM
            ? 1
            : Math.min(
                1,
                Math.max(0, (vh * 0.85 - r.top) / (r.height + vh * 0.35)),
              );
        const n = Math.round(p * wds.length);
        wds.forEach((w, i) => w.classList.toggle("on", i < n));
      }
      if (tl) {
        const tr = tl.getBoundingClientRect(),
          fp = Math.min(1, Math.max(0, (vh * 0.6 - tr.top) / tr.height));
        tl.style.setProperty("--f", fp.toFixed(3));
        tli.forEach((li) =>
          li.classList.toggle("on", li.getBoundingClientRect().top < vh * 0.6),
        );
      }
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

    // publications disclosure
    const pubBtn = $("#pubBtn") as HTMLButtonElement | null,
      pubMore = $("#pubMore") as HTMLElement | null;
    if (pubBtn && pubMore)
      on(pubBtn, "click", () => {
        const open = pubBtn.getAttribute("aria-expanded") === "true";
        pubBtn.setAttribute("aria-expanded", String(!open));
        pubMore.hidden = open;
        pubBtn.textContent = open ? "Show all publications" : "Show fewer";
      });

    return () => {
      alive.v = false;
      offs.forEach((f2) => f2());
      io.disconnect();
      so.disconnect();
    };
  }, []);

  return (
    <div className="dp dp-doc dp-dpx" ref={root}>
      <section className="pf">
        <div className="w">
          <div className="pf-g">
            <div className="rvg">
              <span className="eyebrow rv">{d.eyebrow}</span>
              <h1>
                <span className="ln">
                  <span>{d.first}</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">{d.last}</span>
                  </span>
                </span>
              </h1>
              <div className="pf-role rv d1">
                {d.roleDeg}
                <i></i>
                <span>{d.roleTitle}</span>
              </div>
              <p className="answer rv d1">{d.bio}</p>
              <div className="pf-acts rv d2">
                <a className="btn b-amber" href="#hours">
                  Book with {d.short} <span className="ar">{ARR}</span>
                </a>
                <a className="btn b-line" href={TEL}>
                  Call {siteConfig.phone.display}
                </a>
              </div>
            </div>
            <div className="pf-art rv d1">
              <div className="pf-disc"></div>
              <div className="pf-arch">
                <img
                  src={d.heroImg}
                  alt={d.full}
                  id="heroImg"
                  style={{ objectPosition: d.heroPos }}
                />
              </div>
              <div className="pf-sym" aria-hidden="true">
                <svg viewBox={d.symvb}>
                  <use
                    href={`#${d.sym}`}
                    className="ill"
                    id="symU"
                    style={
                      { "--sw": "5", "--airw": "4" } as React.CSSProperties
                    }
                  />
                </svg>
              </div>
              <div className="pf-reg">
                <b>{d.regTitle}</b>
                Registration no. {d.regNumber ?? <ConfirmChip />}
                {d.email ? (
                  <a className="pf-mail" href={d.email.href}>
                    {d.email.label}
                  </a>
                ) : null}
              </div>
            </div>
          </div>
          <div className="pf-facts rv">{d.facts}</div>
        </div>
      </section>

      {d.credentials ? (
        <section className="sec qr" id="credentials">
          <div className="w">
            <span className="eyebrow rv">Qualifications and registration</span>
            <div className="qr-g">{d.credentials}</div>
          </div>
        </section>
      ) : null}

      <nav className="pf-nav" aria-label="On this page">
        <div className="w" id="pfNav">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
          <a className="bk" href="#hours">
            Book a visit
          </a>
        </div>
      </nav>

      {d.howWorks}

      <section className="pf-q" id="words">
        <div className="w">
          <figure style={{ margin: "0" }}>
            <blockquote id="quote">{d.quote}</blockquote>
            <figcaption>
              <img loading="lazy" src={d.avatar} alt="" />
              {d.full}
            </figcaption>
          </figure>
          {d.follow ? (
            <div className="soc-row rv">
              <div>
                <b>Follow {d.short}</b>
                <p>
                  Short, plain-language explainers on mental health. They do not
                  replace a consultation.
                </p>
              </div>
              <SocialLinks className="soc-labels" labels />
            </div>
          ) : null}
        </div>
      </section>

      <section className="sec" id="training" style={{ paddingTop: "40px" }}>
        <div className="w pf-tr">
          <div className="pf-tr-l rvg">
            <span className="eyebrow rv">Training and experience</span>
            <h2 className="h2" style={{ marginTop: "16px" }}>
              <span className="ln">
                <span>{d.trh1}</span>
              </span>
              <span className="ln">
                <span>
                  <span className="it">{d.trh2}</span>
                </span>
              </span>
            </h2>
            <p className="lede rv d1" style={{ marginTop: "18px" }}>
              {d.trlede}
            </p>
            <div className="ph2 rv d2">
              <img loading="lazy" src={d.trimg} alt="" />
            </div>
          </div>
          <ol className="tl2" id="tl2">
            {d.timeline}
          </ol>
          {d.trainingAside}
        </div>
      </section>

      {d.postTraining}

      <section className="sec" id="treats" style={{ paddingTop: "40px" }}>
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Areas of expertise</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>{d.exh1}</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">{d.exh2}</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">{d.exlede}</p>
          </div>
          <div className={d.exBento ? "ex exb" : "ex"}>{d.expertise}</div>
          <div className="also rv">
            <span>Also sees people for</span>
            {d.also.map(([label, href]) => (
              <Link key={label} href={href}>
                {label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" id="visit" style={{ paddingTop: "20px" }}>
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Your visit</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>What to expect</span>
                </span>
                <span className="ln">
                  <span>
                    with <span className="it">{d.short}.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">{d.vislede}</p>
          </div>
          <div className="vs rv">{d.visit}</div>
        </div>
      </section>

      <section className="sec" id="recognition" style={{ paddingTop: "20px" }}>
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Recognition and community</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Beyond the</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">clinic room.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">{d.rglede}</p>
          </div>
          <div className="rg rv">{d.recognition}</div>
        </div>
      </section>

      {d.publications}

      <section className="sec" id="hours" style={{ paddingTop: "20px" }}>
        <div className="w">
          <div className="sched">
            <div className="rv">
              <span className="eyebrow">Hours and booking</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                When you can see <span className="it">{d.short}</span>
              </h2>
              {d.schedule === "appointment" ? null : (
                <div className="st" id="st">
                  <i></i>
                  <span id="stT">Checking hours</span>
                </div>
              )}
              <address>
                Hoping Horizons Clinic
                <br />
                Doctors Plaza, F39, East of Kailash
                <br />
                New Delhi 110065
              </address>
              <div className="acts">
                <Link className="btn b-amber" href={BOOK}>
                  Book with {d.short} <span className="ar">{ARR}</span>
                </Link>
                <a className="btn b-line" href={TEL}>
                  Call {siteConfig.phone.display}
                </a>
              </div>
            </div>
            {d.schedule === "appointment" ? (
              <div className="rv d1 appt">
                <h3>On appointment basis only</h3>
                <p>
                  {d.full} sees patients by appointment. Send a booking request
                  and the clinic will confirm a day and time with you.
                </p>
                <Link
                  className="btn b-amber"
                  href={`/book/?doctor=${siteConfig.doctors.anish.slug}`}
                >
                  Request an appointment <span className="ar">{ARR}</span>
                </Link>
              </div>
            ) : (
              <div className="rv d1">
                <div className="wk" id="wk">
                  <div className="wk-h">
                    <span></span>
                    <div>
                      {SCALE_LABELS.map((l) => (
                        <span key={l}>{l}</span>
                      ))}
                    </div>
                  </div>
                  {DAYS.map((day) => (
                    <div className="wk-r" key={day}>
                      <span>{day}</span>
                      <div className="tr"></div>
                    </div>
                  ))}
                </div>
                <p className="wk-note">{d.hoursnote}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <Link className="tg rv" href={d.otherHref}>
            <span className="duo">
              <img loading="lazy" src={d.avatar} alt="" />
              <img loading="lazy" src={d.otherAvatar} alt="" />
            </span>
            <div>
              <h2>{d.tgh}</h2>
              <p>{d.tgp}</p>
            </div>
            <span className="btn b-amber">
              {d.tgbtn} <span className="ar">{ARR}</span>
            </span>
          </Link>
        </div>
      </section>

      {d.photoStrip}

      <section className="sec" id="faq" style={{ paddingTop: "0" }}>
        <div className="w fq">
          <h2 className="h2 rv">
            Questions about <span className="it">{d.short}</span>
          </h2>
          <div className="rv d1">{d.faq}</div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="urgent rv">
            <div>
              <h2>When to get help now</h2>
              <ul>
                {d.urgent.map((li) => (
                  <li key={li}>{li}</li>
                ))}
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
            {d.closing}
            <h2>{d.ctah}</h2>
            <div>
              <p>Call, WhatsApp or book online. {ctaHours()}</p>
              <div className="acts">
                <Link className="btn b-amber" href={BOOK}>
                  Book with {d.short} <span className="ar">{ARR}</span>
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
