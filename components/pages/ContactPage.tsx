"use client";

import Link from "next/link";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/brand/Logo";
import { GmapEmbed } from "@/components/ui/GmapEmbed";

import {
  ctaHours,
  nowIST,
  trackHtml,
  SCALE_LABELS,
  openStatusFor,
  statusLine,
} from "@/lib/hours";
import { siteConfig } from "@/lib/site-config";
import { trackEvent } from "@/lib/analytics";

// Contact and directions — ported from hoping-horizons-contact.html (contact-src.html).

const BOOK = "/book/";
const TEL = `tel:${siteConfig.phone.e164}`;
const WA = `https://wa.me/${siteConfig.whatsappNumber}`;
const MAPS = siteConfig.address.mapsUrl;
const PALLAVI = "/images/clinic/dr-pallavi-headshot-square.jpg";
const ANISH = "/images/doctors/avatar-anish.jpg";
const PROD = process.env.NODE_ENV === "production";
const CFM = (t: string) =>
  PROD ? "" : '<span class="confirm">? ' + t + "</span>";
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
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function ContactPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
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

    /* copy address */
    const cp = $("#cp");
    on(cp, "click", () => {
      const t =
        "Hoping Horizons Clinic, Doctors Plaza, F39, East of Kailash, New Delhi 110065";
      const okF = () => {
        cp.classList.add("ok");
        cp.querySelector("span")!.textContent = "Copied";
        window.setTimeout(() => {
          cp.classList.remove("ok");
          cp.querySelector("span")!.textContent = "Copy address";
        }, 2200);
      };
      try {
        navigator.clipboard.writeText(t).then(okF, okF);
      } catch {
        okF();
      }
    });

    /* map modes */
    const C = CFM("");
    const MODES = [
      {
        s: "By metro",
        b: "Nearest station: " + siteConfig.address.landmark,
        l: [
          "Take the exit towards East of Kailash " + C,
          "Walk or take an auto along the main road",
          "Turn into the inner lane to Doctors Plaza",
          "F39 is marked by the pin",
        ],
      },
      {
        s: "By car",
        b: "Parking at Doctors Plaza",
        l: [
          'Search "Doctors Plaza, East of Kailash" in your maps app',
          "Park at Doctors Plaza",
          "Walk 2 minutes to F39",
          "Evenings get busy, so allow extra time",
        ],
      },
      {
        s: "By auto or cab",
        b: "Drop-off at the inner lane",
        l: [
          "Set the drop point to Doctors Plaza, F39",
          "Ask to stop at the inner lane entrance",
          "F39 is a short walk from the gate",
          `Call ${siteConfig.phone.display} if you cannot find us`,
        ],
      },
    ];
    const R = [
      [$("#r0")],
      [$("#r1"), $("#r1w")],
      [$("#r2")],
    ] as unknown as SVGPathElement[][];
    const ST = [
      [$("#s0")],
      [$("#park")],
      [$("#s2")],
    ] as unknown as SVGElement[][];
    const dot = $("#dot") as unknown as SVGCircleElement;
    const tabs = $$(".mp-tabs button");
    let raf = 0;
    const mode = (i: number) => {
      tabs.forEach((b, k) => b.setAttribute("aria-selected", String(k === i)));
      $$(".rt2").forEach((p) => p.classList.remove("on"));
      ST.forEach((g, k) => g.forEach((p) => p.classList.toggle("on", k === i)));
      void document.body.offsetWidth;
      R[i].forEach((p) => p.classList.add("on"));
      $("#mcS").textContent = MODES[i].s;
      $("#mcB").innerHTML = MODES[i].b;
      $("#mcL").innerHTML = MODES[i].l
        .map((x) => "<li><span>" + x + "</span></li>")
        .join("");
      cancelAnimationFrame(raf);
      const p = R[i][0],
        L = p.getTotalLength();
      let t0: number | null = null;
      const D = 2200;
      dot.style.opacity = "1";
      if (RM) {
        const e = p.getPointAtLength(L);
        dot.setAttribute("cx", String(e.x));
        dot.setAttribute("cy", String(e.y));
        return;
      }
      const step = (ts: number) => {
        if (t0 === null) t0 = ts;
        const f = Math.min(1, (ts - t0) / D),
          ez = 1 - Math.pow(1 - f, 3),
          pt = p.getPointAtLength(L * ez);
        dot.setAttribute("cx", String(pt.x));
        dot.setAttribute("cy", String(pt.y));
        if (f < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    tabs.forEach((b, i) => on(b, "click", () => mode(i)));
    const mo = new IntersectionObserver(
      (es) => {
        if (es[0].isIntersecting) {
          window.setTimeout(() => mode(0), 700);
          mo.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    mo.observe($(".mp"));

    /* phone wave */
    const wv = $(".wave");
    for (let i = 0; i < 34; i++) {
      const b = document.createElement("i");
      b.style.animationDelay = (-(i * 137) % 1400) / 1000 + "s";
      b.style.animationDuration = 1 + ((i * 7) % 6) / 10 + "s";
      wv.appendChild(b);
    }

    /* whatsapp composer */
    const T = [
      "I would like to book a first visit",
      "I would like to change my visit",
      "I would like to share my reports before my visit",
      "I have a question",
    ];
    let tp = 0,
      dc = "";
    const bub = $("#bub"),
      go = $("#wcGo") as HTMLAnchorElement,
      nmi = $("#wcN") as HTMLInputElement;
    const compose = () => {
      const n = nmi.value.trim().replace(/[<>]/g, "");
      let msg =
        "Hello, " +
        (n ? "this is " + n + ". " : "") +
        T[tp] +
        "." +
        (dc ? " Doctor: " + dc + "." : "");
      if (tp === 0) msg += " What times are free this week?";
      bub.textContent = msg;
      bub.classList.remove("typing");
      void (bub as HTMLElement).offsetWidth;
      bub.classList.add("typing");
      go.href = WA + "?text=" + encodeURIComponent(msg);
    };
    const pick = (id: string, cb: (v: string) => void) => {
      const bs = $$("#" + id + " button");
      bs.forEach((b) =>
        on(b, "click", () => {
          bs.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          cb(b.dataset.v ?? "");
          compose();
        }),
      );
    };
    pick("pkT", (v) => {
      tp = +v;
    });
    pick("pkD", (v) => {
      dc = v;
    });
    on(nmi, "input", compose);
    on(go, "click", () =>
      trackEvent("whatsapp_click", { placement: "contact_composer" }),
    );
    compose();

    /* hours (IST) */
    const wk = $("#wk"),
      st = $("#st"),
      stT = $("#stT");
    const renderWk = () => {
      const now = nowIST();
      wk.querySelectorAll(".wk-r").forEach((r, i) => {
        r.classList.toggle("today", i === now.dow);
        const tr = r.querySelector(".tr") as HTMLElement;
        tr.innerHTML = trackHtml(i, now);
      });
      const s = openStatusFor(now.dow, now.hr);
      st.classList.toggle("open", s.open);
      stT.innerHTML = s.open
        ? "Open now <em>until " + s.until + " IST</em>"
        : s.lunch
          ? "Closed for lunch <em>opens at " +
            s.next.replace("today at ", "") +
            " IST</em>"
          : "Closed now <em>opens " + s.next + " IST</em>";
    };
    renderWk();
    const wkId = window.setInterval(renderWk, 60000);
    offs.push(() => clearInterval(wkId));

    return () => {
      cancelAnimationFrame(raf);
      offs.forEach((f2) => f2());
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div className="dp dp-contact dp-dpx" ref={root}>
      <section className="ch">
        <div className="w">
          <div className="ch-g">
            <div className="rvg">
              <span className="eyebrow rv">Contact and directions</span>
              <h1>
                <span className="ln">
                  <span>Come in.</span>
                </span>
                <span className="ln">
                  <span>
                    We are <span className="it">easy to find.</span>
                  </span>
                </span>
              </h1>
              <p className="lede rv d1">
                One clinic, one front desk, one number for both doctors. Call or
                WhatsApp to book, ask a question or change a visit.
              </p>
              <div className="adr rv d2">
                <div>
                  <small>Address</small>
                  <address>
                    Doctors Plaza, F39, East of Kailash
                    <span>New Delhi 110065</span>
                  </address>
                </div>
                <button className="cp" id="cp" type="button">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="8" y="8" width="13" height="13" rx="3" />
                    <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
                  </svg>
                  <span>Copy address</span>
                </button>
                <div className="st2" id="st">
                  <i></i>
                  <span id="stT">Checking hours</span>
                </div>
              </div>
              <p className="towns rv d3">
                Easy to reach from Kalkaji, Nehru Place, Govindpuri, Greater
                Kailash, Lajpat Nagar and across Delhi NCR.
              </p>
              <div className="ph-acts rv d3">
                <a
                  className="btn b-amber"
                  href={MAPS}
                  target="_blank"
                  rel="noopener"
                >
                  Get directions <span className="ar">{ARR}</span>
                </a>
                <a className="btn b-line" href={TEL}>
                  Call {siteConfig.phone.display}
                </a>
              </div>
            </div>

            <div className="rv d1">
              <div className="mp">
                <div
                  className="mp-tabs"
                  role="tablist"
                  aria-label="How are you coming"
                >
                  <button role="tab" aria-selected="true">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="5" y="3" width="14" height="14" rx="4" />
                      <path d="M5 11h14M8 21l2-4M16 21l-2-4" />
                      <circle cx="9" cy="14" r=".6" />
                      <circle cx="15" cy="14" r=".6" />
                    </svg>
                    Metro
                  </button>
                  <button role="tab" aria-selected="false">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 16V11l2-5h12l2 5v5M4 16h16M4 16v3M20 16v3" />
                      <circle cx="8" cy="13" r=".6" />
                      <circle cx="16" cy="13" r=".6" />
                    </svg>
                    Car
                  </button>
                  <button role="tab" aria-selected="false">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M3 17V9a4 4 0 0 1 4-4h7l5 6v6H3z" />
                      <circle cx="7" cy="18" r="2" />
                      <circle cx="16" cy="18" r="2" />
                    </svg>
                    Cab
                  </button>
                </div>
                <GmapEmbed
                  title="Map - Hoping Horizons Clinic, Doctors Plaza F39, East of Kailash, New Delhi"
                  facade={
                    <svg
                      className="map"
                      viewBox="0 0 600 560"
                      aria-hidden="true"
                    >
                      <rect
                        className="blk"
                        x="140"
                        y="150"
                        width="140"
                        height="160"
                        rx="14"
                      />
                      <rect
                        className="blk"
                        x="320"
                        y="150"
                        width="130"
                        height="160"
                        rx="14"
                      />
                      <rect
                        className="blk"
                        x="490"
                        y="150"
                        width="120"
                        height="160"
                        rx="14"
                      />
                      <rect
                        className="blk"
                        x="-10"
                        y="150"
                        width="110"
                        height="250"
                        rx="14"
                      />
                      <rect
                        className="blk"
                        x="140"
                        y="350"
                        width="140"
                        height="220"
                        rx="14"
                      />
                      <rect
                        className="blk"
                        x="490"
                        y="350"
                        width="120"
                        height="220"
                        rx="14"
                      />
                      <rect
                        className="blk"
                        x="-10"
                        y="440"
                        width="110"
                        height="130"
                        rx="14"
                      />
                      <path className="rd m" d="M-20 118 L620 98" />
                      <path className="cl" d="M-20 118 L620 98" />
                      <path
                        className="rd s"
                        d="M300 108 V580 M470 103 V580 M120 114 V580 M-20 330 H620 M-20 420 H120"
                      />
                      <text
                        className="lbl"
                        x="150"
                        y="80"
                        transform="rotate(-1.8 150 80)"
                      >
                        Main road
                      </text>
                      <text
                        className="lbl"
                        x="318"
                        y="500"
                        transform="rotate(-90 318 500)"
                      >
                        Inner lane
                      </text>
                      <rect
                        className="bld2"
                        x="160"
                        y="170"
                        width="44"
                        height="58"
                        rx="6"
                      />
                      <rect
                        className="bld2"
                        x="214"
                        y="170"
                        width="50"
                        height="40"
                        rx="6"
                      />
                      <rect
                        className="bld2"
                        x="160"
                        y="240"
                        width="104"
                        height="52"
                        rx="6"
                      />
                      <rect
                        className="bld2"
                        x="505"
                        y="170"
                        width="90"
                        height="56"
                        rx="6"
                      />
                      <rect
                        className="bld2"
                        x="505"
                        y="238"
                        width="44"
                        height="54"
                        rx="6"
                      />
                      <rect
                        className="bld2"
                        x="160"
                        y="370"
                        width="100"
                        height="70"
                        rx="6"
                      />
                      <rect
                        className="bld2"
                        x="160"
                        y="452"
                        width="56"
                        height="90"
                        rx="6"
                      />
                      <rect
                        className="bld2"
                        x="10"
                        y="170"
                        width="74"
                        height="96"
                        rx="6"
                      />
                      <rect
                        className="bld2"
                        x="340"
                        y="170"
                        width="94"
                        height="44"
                        rx="6"
                      />
                      <g className="st3" id="park">
                        <rect
                          x="505"
                          y="370"
                          width="90"
                          height="90"
                          rx="12"
                          fill="#fff"
                          stroke="var(--ink)"
                          strokeWidth="2"
                          strokeDasharray="6 6"
                        />
                        <text
                          x="550"
                          y="424"
                          textAnchor="middle"
                          fontFamily="Figtree"
                          fontWeight="700"
                          fontSize="30"
                          fill="var(--ink)"
                        >
                          P
                        </text>
                      </g>
                      <g>
                        <rect
                          className="bld"
                          x="336"
                          y="350"
                          width="112"
                          height="96"
                          rx="10"
                        />
                        <text
                          x="392"
                          y="404"
                          textAnchor="middle"
                          fontFamily="Figtree"
                          fontWeight="700"
                          fontSize="20"
                          fill="#fff"
                        >
                          F39
                        </text>
                        <text
                          x="392"
                          y="426"
                          textAnchor="middle"
                          fontFamily="Figtree"
                          fontWeight="500"
                          fontSize="10.5"
                          letterSpacing="1.4"
                          fill="#C9BFAC"
                        >
                          DOCTORS PLAZA
                        </text>
                      </g>
                      <path
                        className="rt2"
                        id="r0"
                        pathLength="1"
                        d="M40 116.7 L300 108.6 L300 330 L392 330 L392 346"
                      />
                      <path
                        className="rt2"
                        id="r1"
                        pathLength="1"
                        d="M620 98 L470 102.7 L470 415 L505 415"
                      />
                      <path
                        className="rt2 walk"
                        id="r1w"
                        pathLength="1"
                        d="M505 440 L470 440 L470 400 L448 400"
                      />
                      <path
                        className="rt2"
                        id="r2"
                        pathLength="1"
                        d="M300 580 L300 330 L392 330 L392 346"
                      />
                      <circle className="dot" id="dot" r="9" />
                      <g className="st3" id="s0">
                        <circle cx="40" cy="117" r="20" fill="var(--ink)" />
                        <text
                          x="40"
                          y="123"
                          textAnchor="middle"
                          fontFamily="Figtree"
                          fontWeight="700"
                          fontSize="16"
                          fill="#fff"
                        >
                          M
                        </text>
                        <text className="lbl" x="66" y="150">
                          Metro
                        </text>
                      </g>
                      <g className="st3" id="s2">
                        <circle
                          cx="300"
                          cy="530"
                          r="14"
                          fill="#fff"
                          stroke="var(--ink)"
                          strokeWidth="2.5"
                        />
                        <circle cx="300" cy="530" r="5" fill="var(--ink)" />
                      </g>
                      <circle
                        className="pulse"
                        cx="392"
                        cy="330"
                        r="16"
                        fill="var(--amber)"
                      />
                      <g className="pin">
                        <path
                          d="M392 336c-16-18-24-30-24-42a24 24 0 0 1 48 0c0 12-8 24-24 42z"
                          fill="var(--amber)"
                          stroke="var(--ink)"
                          strokeWidth="3"
                        />
                        <circle cx="392" cy="294" r="9" fill="var(--ink)" />
                      </g>
                    </svg>
                  }
                />
                <div className="mp-card" aria-live="polite">
                  <small id="mcS">By metro</small>
                  <b id="mcB">{siteConfig.address.landmark}</b>
                  <ol id="mcL"></ol>
                </div>
              </div>
              <p className="mp-note">
                <span>
                  Interactive map - drag to explore.{" "}
                  <a href={MAPS} target="_blank" rel="noopener">
                    Open in Google Maps
                  </a>
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Reach us</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Pick the way</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">that suits you.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Calls and messages go to our front desk, who book visits for both
              doctors and pass on questions about care.
            </p>
          </div>
          <div className="wy rvg">
            <a className="big rv" href={TEL}>
              <span className="go">{ARR}</span>
              <span className="ic2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                </svg>
              </span>
              <div className="wave" aria-hidden="true"></div>
              <small>Call the front desk</small>
              <b>{siteConfig.phone.display}</b>
              <p>
                For booking, changing a visit, or a quick question. During
                clinic hours.
              </p>
            </a>
            <a className="amb rv d1" href={WA} target="_blank" rel="noopener">
              <span className="go">{ARR}</span>
              <span className="ic2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 20l1.4-4A8 8 0 1 1 8 18.6z" />
                  <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.6-2-1-1 1c-1-.5-1.4-.9-1.9-1.9l1-1-1-2z" />
                </svg>
              </span>
              <small>WhatsApp</small>
              <b>Same number</b>
              <p>Message any time. We reply {siteConfig.bookingReplyTime}.</p>
            </a>
            <a className="rv d2" href="mailto:info@hopinghorizonsclinic.com">
              <span className="go">{ARR}</span>
              <span className="ic2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="5" width="18" height="14" rx="3" />
                  <path d="M3 8l9 6 9-6" />
                </svg>
              </span>
              <small>Email</small>
              <b style={{ fontSize: "20px", overflowWrap: "anywhere" }}>
                info@hopinghorizonsclinic.com
              </b>
              <p>For reports, letters and anything that is not urgent.</p>
            </a>
            <Link className="rv d1" href={BOOK}>
              <span className="go">{ARR}</span>
              <span className="ic2">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="4" y="5" width="16" height="15" rx="3" />
                  <path d="M4 10h16M9 3v4M15 3v4" />
                </svg>
              </span>
              <small>Online</small>
              <b>Request a visit</b>
              <p>Pick a doctor, day and time. We call to confirm.</p>
            </Link>
            <div
              className="rv d2"
              style={{
                background: "#fff",
                boxShadow: "inset 0 0 0 1.5px var(--line)",
              }}
            >
              <span className="ic2" style={{ background: "var(--cream)" }}>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </span>
              <small>Response</small>
              <b>Same clinic day</b>
              <p>Messages after hours are answered on the next clinic day.</p>
            </div>
          </div>
          <div className="soc-row rv">
            <div>
              <b>Follow along</b>
              <p>
                Short explainers from Dr. Pallavi and clinic news. Please do not
                send medical questions or reports by social media messages.
              </p>
            </div>
            <SocialLinks className="soc-labels" labels />
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="wc">
            <div className="rvg">
              <span className="eyebrow rv">Not sure what to say?</span>
              <h2 className="h2 rv" style={{ marginTop: "16px" }}>
                Write your message <span className="it">in two taps.</span>
              </h2>
              <h3 className="rv">What is it about?</h3>
              <div className="pk rv" id="pkT">
                <button type="button" aria-pressed="true" data-v="0">
                  Book a first visit
                </button>
                <button type="button" aria-pressed="false" data-v="1">
                  Change my visit
                </button>
                <button type="button" aria-pressed="false" data-v="2">
                  Share reports
                </button>
                <button type="button" aria-pressed="false" data-v="3">
                  A question
                </button>
              </div>
              <h3 className="rv">Who with?</h3>
              <div className="pk rv" id="pkD">
                <button
                  type="button"
                  aria-pressed="false"
                  data-v="Dr. Pallavi Rajhans (psychiatry)"
                >
                  Dr. Pallavi
                </button>
                <button
                  type="button"
                  aria-pressed="false"
                  data-v="Dr. Anish Kumar (lungs)"
                >
                  Dr. Anish
                </button>
                <button
                  type="button"
                  aria-pressed="false"
                  data-v="both doctors"
                >
                  Both
                </button>
                <button type="button" aria-pressed="true" data-v="">
                  Not sure
                </button>
              </div>
              <h3 className="rv">
                Your name{" "}
                <span style={{ fontWeight: "400", color: "var(--grey)" }}>
                  (optional)
                </span>
              </h3>
              <input
                className="rv"
                id="wcN"
                type="text"
                placeholder="Your first name"
                autoComplete="given-name"
                maxLength={40}
              />
              <p className="wc-note rv">
                Nothing is sent from this page. The button opens WhatsApp with
                your message ready, and you choose whether to send it. Please
                keep medical details for the doctor.
              </p>
            </div>
            <div className="phn rv d1">
              <div className="phn-in">
                <div className="phn-top">
                  <span className="lg">
                    <Logo
                      variant="mark"
                      style={{ width: "100%", height: "100%" }}
                    />
                  </span>
                  <div>
                    <b>Hoping Horizons Clinic</b>
                    <span>Front desk</span>
                  </div>
                </div>
                <div className="chat">
                  <div className="bub sys">
                    Messages are answered in clinic hours
                  </div>
                  <div className="bub" id="bub"></div>
                </div>
                <div className="phn-bot">
                  <a
                    className="btn b-amber"
                    id="wcGo"
                    href={WA}
                    target="_blank"
                    rel="noopener"
                  >
                    Open in WhatsApp <span className="ar">{ARR}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w hr2">
          <div className="rvg">
            <span className="eyebrow rv">Clinic hours</span>
            <h2 className="h2" style={{ marginTop: "16px" }}>
              <span className="ln">
                <span>Mornings and</span>
              </span>
              <span className="ln">
                <span>
                  <span className="it">afternoons.</span>
                </span>
              </span>
            </h2>
            <p className="lede rv d1" style={{ marginTop: "20px" }}>
              Six days a week, closed on Sundays. Times are in India Standard
              Time.
            </p>
            <div className="dd rv d2">
              <div>
                <img loading="lazy" src={PALLAVI} alt="" />
                <span>
                  <b>Dr. Pallavi</b>All clinic hours
                </span>
              </div>
              <div>
                <img loading="lazy" src={ANISH} alt="" />
                <span>
                  <b>Dr. Anish</b>By appointment only
                </span>
              </div>
            </div>
          </div>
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
            <p className="wk-note">
              Dr. Anish Kumar sees patients on appointment basis only. Message
              or call us to arrange a time. {siteConfig.holidaysNote}.
            </p>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Getting here</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>The small things</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">that help.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Details marked with a yellow chip are being confirmed with the
              clinic before launch.
            </p>
          </div>
          <div className="gh rvg">
            <div className="rv">
              <svg
                viewBox="0 0 48 48"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="12" y="6" width="24" height="28" rx="7" />
                <path d="M12 22h24M17 42l4-8M31 42l-4-8" />
              </svg>
              <h3>Metro</h3>
              <p>
                {siteConfig.address.landmark} is the nearest station, about a
                2-minute walk from the clinic.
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
                <rect x="8" y="8" width="32" height="32" rx="8" />
                <path d="M20 34V16h7a5 5 0 0 1 0 10h-7" />
              </svg>
              <h3>Parking</h3>
              <p>
                Parking at Doctors Plaza. Evenings can be busy, so allow a few
                extra minutes.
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
                <circle cx="24" cy="9" r="4" />
                <path d="M24 15v13h10l4 10M24 21h-8" />
                <path d="M18 29a10 10 0 1 0 12 10" />
              </svg>
              <h3>Access</h3>
              <p>
                Lift in the building. Tell us when you book and we will help you
                in.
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
                <path d="M24 42s14-11 14-23a14 14 0 0 0-28 0c0 12 14 23 14 23z" />
                <circle cx="24" cy="19" r="5" />
              </svg>
              <h3>Finding F39</h3>
              <p>Look for Doctors Plaza signage, then take the lift to F39.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" id="faq" style={{ paddingTop: "0" }}>
        <div className="w fq">
          <h2 className="h2 rv">
            Contact <span className="it">questions</span>
          </h2>
          <div className="rv d1">
            <details open>
              <summary>
                Can I walk in without booking?<i></i>
              </summary>
              <p>
                Yes, walk-ins are welcome. Calling or WhatsApp ahead just means
                a doctor is free when you arrive, so your visit is quicker.
              </p>
            </details>
            <details>
              <summary>
                Is there a separate number for each doctor?<i></i>
              </summary>
              <p>
                No. {siteConfig.phone.display} is the clinic number for both
                doctors. The front desk books visits and passes on messages.
              </p>
            </details>
            <details>
              <summary>
                Can I send my reports before the visit?<i></i>
              </summary>
              <p>
                Yes, by email or WhatsApp. Bring the originals or printouts on
                the day too.
              </p>
            </details>
            <details>
              <summary>
                Do you answer on Sundays?<i></i>
              </summary>
              <p>
                The clinic is closed on Sundays. Messages are answered on the
                next clinic day. In a crisis, call 112, 108 or Tele-MANAS 14416.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }} id="book">
        <div className="w">
          <div className="urgent rv">
            <div>
              <h2>When to get help now</h2>
              <ul>
                <li>
                  Sudden severe breathlessness, blue lips, chest pain or
                  fainting
                </li>
                <li>Thoughts of harming yourself or ending your life</li>
                <li>Someone is unsafe or not responding</li>
              </ul>
              <p
                style={{
                  marginTop: "12px",
                  color: "#5B1C1C",
                  fontSize: "14px",
                }}
              >
                We are an outpatient clinic and cannot offer emergency care. Do
                not wait for a reply from us.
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
              See you at <span className="it">F39.</span>
            </h2>
            <div>
              <p>
                {ctaHours()} {siteConfig.address.building},{" "}
                {siteConfig.address.area}, {siteConfig.address.city}{" "}
                {siteConfig.address.pin}.
              </p>
              <div className="acts">
                <Link className="btn b-amber" href={BOOK}>
                  Book a visit <span className="ar">{ARR}</span>
                </Link>
                <a
                  className="btn b-line"
                  href={WA}
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
