"use client";
// Home page — faithful React port of hoping-horizons-home.html (v3).
// All scroll/animation logic runs inside rAF loops writing to the DOM, as in
// the approved preview. Reduced-motion users get final states.
import { useEffect, useRef } from "react";
import Link from "next/link";
import { GmapEmbed } from "@/components/ui/GmapEmbed";
import { useReveal } from "@/lib/design-hooks";
import { siteConfig } from "@/lib/site-config";
import { WhoLooksAfter } from "@/components/ui/WhoLooksAfter";
import {
  weekSessions,
  fmtHour,
  DAY_NAMES,
  hoursGroups,
  closedDays,
  openStatusFor,
  sessionsText,
} from "@/lib/hours";

const PALLAVI = "/images/clinic/dr-pallavi-headshot-square.jpg";
const ANISH = "/images/doctors/avatar-anish.jpg";
const BOOK = "/book/";
const DIRS = siteConfig.address.mapsUrl;
const TEL = `tel:${siteConfig.phone.e164}`;

/* Doctor data for the switcher (from the preview). */
const DOC = [
  {
    n: "Dr. Pallavi Rajhans",
    r: "Founder and Consultant Psychiatrist",
    img: "/images/doctors/p-port.jpg",
    g: [
      ["/images/doctors/p-talk.jpg", "Speaking about mental health"],
      ["/images/doctors/p-read.jpg", "Preparing for a session"],
    ],
    an: false,
    bt: "Psychiatry  ·  AIIMS New Delhi  ·  Psychiatry  ·  AIIMS  ·  ",
    ic: "#sy-brain",
    bk: "Book with Dr. Pallavi",
    prof: "/doctors/dr-pallavi-rajhans/",
    a: "Dr. Pallavi trained in psychiatry at AIIMS New Delhi and worked as a Senior Resident at AIIMS and its National Drug Dependence Treatment Centre. She has a special interest in mood and anxiety disorders and women’s mental health, and is certified in child and adolescent psychiatry and in cognitive behaviour therapy.",
    st: [
      [3, "", "years as Senior Resident at AIIMS"],
      ["MD", "", "Psychiatry, AIIMS New Delhi"],
      [2023, "", "Balint award, IASP"],
    ],
    tl: [
      ["Degree", "MBBS", "Patna Medical College"],
      ["Degree", "MD Psychiatry", "AIIMS, New Delhi"],
      ["2019 to 2022", "Senior Resident", "AIIMS, New Delhi"],
      ["Role", "Visiting Specialist", "IIT Delhi Hospital"],
      ["Today", "Founder", "Hoping Horizons Clinic"],
    ],
  },
  {
    n: "Dr. Anish Kumar",
    r: "Consultant Pulmonologist",
    img: "/images/doctors/a-port.jpg",
    g: [
      ["/images/doctors/a-desk.jpg", "At his desk"],
      ["/images/doctors/a-xray.jpg", "Reading a chest X-ray"],
    ],
    an: true,
    bt: "Pulmonology  ·  NITRD Delhi  ·  Pulmonology  ·  NITRD  ·  ",
    ic: "#sy-lungs",
    bk: "Book with Dr. Anish",
    prof: "/doctors/dr-anish-kumar/",
    a: "Dr. Anish trained in respiratory medicine at the National Institute of Tuberculosis and Respiratory Diseases in Delhi. He looks after asthma, COPD, tuberculosis, chest infections, interstitial lung disease and sleep apnoea, and arranges tests and procedures when they are needed.",
    st: [
      [11, "+", "years in respiratory medicine"],
      ["DNB", "", "Respiratory Medicine, NITRD"],
      [9, "", "lung conditions looked after"],
    ],
    tl: [
      ["Degree", "MBBS", "Patna Medical College and Hospital"],
      ["Degree", "DNB Respiratory Medicine", "NITRD, Delhi"],
      ["Former", "Senior Resident", "NITRD, Delhi"],
      [
        "Role",
        "Consultant",
        "Max Institute of Respiratory, Critical Care and Sleep Medicine",
      ],
      ["Today", "Consultant Pulmonologist", "Hoping Horizons Clinic"],
    ],
  },
] as const;

const ARR = (
  <span className="ar" aria-hidden="true">
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  </span>
);
const ARR2 = (
  <i>
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  </i>
);
const PM = (
  <span className="pm" aria-hidden="true">
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  </span>
);

export default function HomePage() {
  const root = useRef<HTMLDivElement>(null);
  useReveal(root);

  useEffect(() => {
    const D = document,
      el = root.current;
    if (!el) return;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FINE = matchMedia("(pointer:fine)").matches;
    const $ = <T extends HTMLElement | SVGElement = HTMLElement>(s: string) =>
      el.querySelector<T>(s);
    const $$ = <T extends HTMLElement | SVGElement = HTMLElement>(
      s: string,
    ) => [...el.querySelectorAll<T>(s)];
    const clamp = (v: number, a: number, b: number) =>
      Math.max(a, Math.min(b, v));
    const isM = () => matchMedia("(max-width:1023px)").matches;
    const redraw = (n: Element | null) => {
      if (!n) return;
      n.classList.add("off");
      void (n as HTMLElement).getBoundingClientRect();
      n.classList.remove("off");
    };
    const cleanups: (() => void)[] = [];
    const on = (
      t: EventTarget,
      e: string,
      f: EventListenerOrEventListenerObject,
      o?: AddEventListenerOptions,
    ) => {
      t.addEventListener(e, f, o);
      cleanups.push(() => t.removeEventListener(e, f, o));
    };
    const iv = (f: () => void, ms: number) => {
      const id = setInterval(f, ms);
      cleanups.push(() => clearInterval(id));
    };

    /* ---------- Live hours (India time) ---------- */
    // From siteConfig hours via lib/hours (sessions, lunch break aware).
    const ist = () => {
      const n = new Date();
      const u = n.getTime() + n.getTimezoneOffset() * 60000;
      return new Date(u + 330 * 60000);
    };
    function status() {
      const t = ist(),
        dow = (t.getDay() + 6) % 7,
        h = t.getHours() + t.getMinutes() / 60,
        st = openStatusFor(dow, h),
        today = weekSessions[dow];
      const todayText = today ? sessionsText(today, ", ") : "";
      if (st.open)
        return {
          open: true,
          a: "Open now",
          b: "until " + st.until,
          c: "OPD today " + todayText,
        };
      if (st.lunch)
        return {
          open: false,
          a: "Closed for lunch",
          b: "Opens at " + st.next.replace("today at ", ""),
          c: "Closed for lunch, opens at " + st.next.replace("today at ", ""),
        };
      if (st.next.startsWith("today"))
        return {
          open: false,
          a: "Opens today",
          b: st.next.replace("today ", ""),
          c: "OPD today " + todayText,
        };
      for (let i = 1; i <= 7; i++) {
        const nd = (dow + i) % 7,
          ns = weekSessions[nd];
        if (ns) {
          const day = i === 1 ? "tomorrow" : DAY_NAMES[nd];
          return {
            open: false,
            a: "Closed now",
            b: "Opens " + day + " " + fmtHour(ns[0][0]),
            c: "Next OPD " + day + ", " + sessionsText(ns, ", "),
          };
        }
      }
      return { open: false, a: "Closed now", b: "", c: "" };
    }
    function paintLive() {
      const s = status(),
        t = ist(),
        d = t.getDay();
      ["#dotS", "#dotB", "#dotV"].forEach((x) =>
        $(x)?.classList.toggle("on", s.open),
      );
      const set = (id: string, v: string) => {
        const n = $(id);
        if (n) n.textContent = v;
      };
      set("#liveS", s.a);
      set("#liveS2", " · " + s.c);
      set("#liveB1", s.open ? "Open now" : "Right now");
      set(
        "#liveB2",
        s.open ? "Open" : s.b.charAt(0).toUpperCase() + s.b.slice(1),
      );
      set("#liveB3", s.c);
      set("#liveV", s.a + " · " + s.b);
      $$(".hr").forEach((r) =>
        (r as HTMLElement).classList.toggle(
          "today",
          (r as HTMLElement).dataset.d!.split(",").includes(String(d)),
        ),
      );
      const m = t.getMinutes(),
        h = t.getHours() % 12;
      const hM = $("#hM"),
        hH = $("#hH");
      if (hM) hM.style.transform = "rotate(" + m * 6 + "deg)";
      if (hH) hH.style.transform = "rotate(" + (h * 30 + m * 0.5) + "deg)";
    }
    const tk = $("#ticks");
    if (tk && !tk.childElementCount) {
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 * Math.PI) / 180,
          r1 = i % 3 ? 48 : 44;
        const p = D.createElementNS("http://www.w3.org/2000/svg", "path");
        p.setAttribute(
          "d",
          "M" +
            (60 + r1 * Math.sin(a)) +
            " " +
            (60 - r1 * Math.cos(a)) +
            "L" +
            (60 + 52 * Math.sin(a)) +
            " " +
            (60 - 52 * Math.cos(a)),
        );
        tk.appendChild(p);
      }
    }
    paintLive();
    iv(paintLive, 30000);

    /* ---------- Preloader, then hero draws itself ---------- */
    const pre = $("#pre"),
      hero = $("#hero");
    const startHero = () => hero?.classList.add("go");
    if (RM) {
      pre?.remove();
      startHero();
    } else {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => pre?.classList.add("up")),
      );
      const c = $("#pcnt"),
        t0 = performance.now();
      (function tick(t: number) {
        const k = Math.min(1, (t - t0) / 1400);
        if (c)
          c.textContent = String(
            Math.round((1 - Math.pow(1 - k, 3)) * 100),
          ).padStart(3, "0");
        if (k < 1) requestAnimationFrame(tick);
        else {
          pre?.classList.add("done");
          setTimeout(startHero, 280);
          setTimeout(() => pre?.remove(), 1400);
        }
      })(t0);
    }

    /* ---------- Orbit explorer ---------- */
    const IC: Record<string, string> = {
      a: '<path d="M12 12m-1 0a1 1 0 1 1 2 0a3 3 0 1 1-6 0a5 5 0 1 1 10 0a7 7 0 1 1-14 0"/>',
      m: '<path d="M7 15a4 4 0 1 1 1.5-7.7A5 5 0 0 1 18 9a3 3 0 0 1 0 6H7zM9 18.5l-1 2M13 18.5l-1 2M17 18.5l-1 2"/>',
      o: '<path d="M8 9c-2.2 0-3.5 1.4-3.5 3S5.8 15 8 15c3 0 5-6 8-6 2.2 0 3.5 1.4 3.5 3S18.2 15 16 15c-3 0-5-6-8-6z"/>',
      i: '<path d="M9 3h5v4H9zM7.5 7h8v10a4 4 0 0 1-8 0zM15.5 11h3.5v4h-3.5"/>',
      w: '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
      s: '<path d="M20 14.5A8 8 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z"/>',
    };
    const OB = [
      {
        s: "m",
        t: "Anxiety and panic",
        d: "Worry that will not switch off, panic attacks, a racing heart or a tight chest. The first signs are often in the body.",
        w: "p",
        ws: "With Dr. Anish too, if breathlessness is part of it",
        ic: "a",
        deg: 215,
      },
      {
        s: "m",
        t: "Low mood and depression",
        d: "Feeling flat, tired or hopeless for weeks, and losing interest in things you used to enjoy. Talking and treatment can both help.",
        w: "p",
        ws: "Psychiatrist",
        ic: "m",
        deg: 180,
      },
      {
        s: "m",
        t: "OCD, ADHD and more",
        d: "Unwanted thoughts and habits, focus and attention, addiction and smoking. Assessment for teenagers and adults.",
        w: "p",
        ws: "Psychiatrist",
        ic: "o",
        deg: 145,
      },
      {
        s: "l",
        t: "Asthma and allergy",
        d: "Wheeze, chest tightness and a cough at night. A clear inhaler plan, and the right technique to use it.",
        w: "a",
        ws: "Pulmonologist",
        ic: "i",
        deg: 325,
      },
      {
        s: "l",
        t: "COPD and a long cough",
        d: "A cough that lasts more than three weeks, or breathlessness that keeps growing, often after years of smoking.",
        w: "a",
        ws: "Pulmonologist",
        ic: "w",
        deg: 0,
      },
      {
        s: "l",
        t: "Snoring and sleep apnoea",
        d: "Loud snoring, pauses in breathing and daytime tiredness. Assessment, and a sleep study referral when needed.",
        w: "a",
        ws: "With Dr. Pallavi too, if sleep and mood are linked",
        ic: "s",
        deg: 35,
      },
    ];
    const ringEl = $("#ring"),
      conn = $("#conn"),
      olL = $("#olL"),
      olR = $("#olR"),
      ocard = $("#ocard"),
      cBrain = $("#cBrain"),
      cLungs = $("#cLungs"),
      clab = $("#clab");
    const svgI = (k: string) =>
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      IC[k] +
      "</svg>";
    const docN = (w: string) =>
      w === "p" ? "Dr. Pallavi Rajhans" : "Dr. Anish Kumar";
    const whoH = (o: (typeof OB)[number]) =>
      '<div class="who"><img loading="lazy" src="' +
      (o.w === "p" ? PALLAVI : ANISH) +
      '" alt=""><span><b>Start with ' +
      docN(o.w) +
      "</b>" +
      o.ws +
      "</span></div>";
    let cur = -1,
      user = false,
      side = "";
    type Node = {
      b: HTMLButtonElement;
      li: HTMLLIElement;
      x: number;
      y: number;
    };
    const nodes: Node[] = [];
    if (ringEl && olL && olR) {
      OB.forEach((o, i) => {
        const b = D.createElement("button");
        b.className = "node";
        b.innerHTML = svgI(o.ic);
        b.setAttribute("aria-label", o.t);
        b.addEventListener("click", () => {
          user = true;
          sel(i);
        });
        b.addEventListener("mouseenter", () => {
          if (FINE) {
            user = true;
            sel(i);
          }
        });
        ringEl.appendChild(b);
        const li = D.createElement("li");
        li.className = "oi";
        li.tabIndex = 0;
        li.innerHTML =
          '<span class="n">0' +
          (i + 1) +
          "</span><h3>" +
          o.t +
          '</h3><div class="more"><div><p>' +
          o.d +
          "</p>" +
          whoH(o) +
          "</div></div>";
        li.addEventListener("click", () => {
          user = true;
          sel(i);
        });
        li.addEventListener("mouseenter", () => {
          if (FINE) {
            user = true;
            sel(i);
          }
        });
        li.addEventListener("focus", () => {
          user = true;
          sel(i);
        });
        (o.s === "m" ? olL : olR).appendChild(li);
        nodes.push({ b, li, x: 0, y: 0 });
      });
      cleanups.push(() =>
        nodes.forEach((n) => {
          n.b.remove();
          n.li.remove();
        }),
      );
    }
    function placeNodes() {
      if (!ringEl) return;
      const R = ringEl.clientWidth,
        r = (R * 245) / 600;
      OB.forEach((o, i) => {
        const a = (o.deg * Math.PI) / 180;
        nodes[i].x = R / 2 + r * Math.cos(a);
        nodes[i].y = R / 2 + r * Math.sin(a);
        nodes[i].b.style.left = nodes[i].x + "px";
        nodes[i].b.style.top = nodes[i].y + "px";
      });
      placeConn();
    }
    function placeConn() {
      if (cur < 0 || !conn || !ringEl) return;
      const n = nodes[cur],
        R = ringEl.clientWidth;
      if (OB[cur].s === "m") {
        conn.style.left = "-36px";
        conn.style.width = Math.max(0, n.x - 40 + 36) + "px";
      } else {
        conn.style.left = n.x + 40 + "px";
        conn.style.width = Math.max(0, R + 36 - n.x - 40) + "px";
      }
      conn.style.top = n.y + "px";
    }
    function sel(i: number) {
      if (i === cur) return;
      cur = i;
      const o = OB[i];
      nodes.forEach((n, k) => {
        n.b.classList.toggle("on", k === i);
        n.li.classList.toggle("on", k === i);
      });
      if (o.s !== side) {
        side = o.s;
        const show = o.s === "m" ? cBrain : cLungs,
          hide = o.s === "m" ? cLungs : cBrain;
        if (hide) (hide as HTMLElement).style.opacity = "0";
        if (show) {
          (show as HTMLElement).style.opacity = "1";
          redraw(show);
        }
        if (clab)
          clab.textContent = o.s === "m" ? "For the mind" : "For the lungs";
      }
      placeConn();
      if (ocard)
        ocard.innerHTML =
          '<span class="n">0' +
          (i + 1) +
          " / 06</span><h3>" +
          o.t +
          "</h3><p>" +
          o.d +
          "</p>" +
          whoH(o) +
          '<div class="nav2"><button aria-label="Previous">&#8592;</button><button aria-label="Next">&#8594;</button></div>';
    }
    if (ocard)
      on(ocard, "click", (e) => {
        const b = (e.target as HTMLElement).closest("button");
        if (!b) return;
        user = true;
        sel((cur + (b.getAttribute("aria-label") === "Next" ? 1 : 5)) % 6);
      });
    sel(0);
    placeNodes();
    let orbVis = false;
    if (ringEl) {
      const oio = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            orbVis = e.isIntersecting;
            if (e.isIntersecting) redraw(side === "m" ? cBrain : cLungs);
          }),
        { threshold: 0.35 },
      );
      oio.observe(ringEl);
      cleanups.push(() => oio.disconnect());
    }
    iv(() => {
      if (orbVis && !user && !RM) sel((cur + 1) % 6);
    }, 4200);

    /* ---------- Service panels ---------- */
    const panels = $$(".panel");
    panels.forEach((p) => {
      const act = () => {
        if (p.classList.contains("on")) return;
        panels.forEach((q) => q.classList.toggle("on", q === p));
        redraw(p.querySelector(".pill use"));
      };
      on(p, "mouseenter", act);
      on(p, "focusin", act);
      on(p, "click", act);
    });

    /* ---------- Breathing pacer ---------- */
    const orb = $("#orb"),
      brPh = $("#brPh"),
      brCt = $("#brCt"),
      brRing = $("#brRing"),
      brGo = $("#brGo");
    let running = false;
    let timers: ReturnType<typeof setTimeout>[] = [];
    let ib = false;
    iv(() => {
      if (running || RM || !orb) return;
      ib = !ib;
      orb.style.setProperty("--s", ib ? ".92" : ".78");
    }, 4000);
    function brStop(done: boolean) {
      running = false;
      timers.forEach(clearTimeout);
      timers = [];
      if (brGo?.firstChild) brGo.firstChild.textContent = "Start breathing ";
      if (brPh) brPh.textContent = done ? "Well done" : "Ready when you are";
      if (brCt) brCt.textContent = "In 4 · Hold 4 · Out 6";
      if (brRing) {
        (brRing as HTMLElement).style.transition = "stroke-dashoffset .6s";
        (brRing as HTMLElement).style.strokeDashoffset = "307.9";
      }
      if (orb) {
        orb.style.transitionDuration = "4s";
        orb.style.setProperty("--s", ".78");
      }
    }
    if (brGo)
      on(brGo, "click", () => {
        if (running) {
          brStop(false);
          return;
        }
        running = true;
        if (brGo.firstChild) brGo.firstChild.textContent = "Stop ";
        const seq: [string, number, number, number][] = [];
        for (let c = 0; c < 4; c++)
          seq.push(
            ["Breathe in", 4, 1.06, c],
            ["Hold", 4, 1.06, c],
            ["Breathe out", 6, 0.78, c],
          );
        let t = 0;
        seq.forEach(([l, d, s, c]) => {
          timers.push(
            setTimeout(() => {
              if (brPh) brPh.textContent = l;
              if (orb) {
                orb.style.transitionDuration = d + "s";
                orb.style.setProperty("--s", String(s));
              }
              if (brCt) brCt.textContent = "Breath " + (c + 1) + " of 4";
            }, t * 1000),
          );
          t += d;
        });
        if (brRing) {
          const ring = brRing as HTMLElement;
          ring.style.transition = "none";
          ring.style.strokeDashoffset = "307.9";
          void ring.getBoundingClientRect();
          ring.style.transition = "stroke-dashoffset " + t + "s linear";
          ring.style.strokeDashoffset = "0";
        }
        timers.push(setTimeout(() => brStop(true), t * 1000));
      });
    cleanups.push(() => timers.forEach(clearTimeout));

    /* ---------- Journey path ---------- */
    const jw = $("#jwrap"),
      jsvg = $("#jsvg"),
      jB = $("#jBase"),
      jD = $("#jDraw") as SVGPathElement | null,
      jS = $("#jSun"),
      jsteps = $$(".jstep");
    let jLen = 0,
      jPts: [number, number][] = [],
      jH = 1,
      jTop = 0;
    function jBuild() {
      if (!jw || !jsvg || !jB || !jD) return;
      const W = jw.clientWidth;
      jH = jw.clientHeight;
      jsvg.setAttribute("viewBox", "0 0 " + W + " " + jH);
      jPts = jsteps.map((s) => {
        const n = s.querySelector(".jnode") as HTMLElement;
        return [
          n.offsetLeft + n.offsetWidth / 2 + (s as HTMLElement).offsetLeft,
          n.offsetTop + n.offsetHeight / 2 + (s as HTMLElement).offsetTop,
        ] as [number, number];
      });
      const sw = isM() ? 16 : 130;
      jTop = Math.max(0, jPts[0][1] - 90);
      let d =
        "M" + jPts[0][0] + " " + jTop + "L" + jPts[0][0] + " " + jPts[0][1];
      for (let i = 1; i < jPts.length; i++) {
        const [x0, y0] = jPts[i - 1],
          [x1, y1] = jPts[i],
          s = (i % 2 ? 1 : -1) * sw,
          dy = (y1 - y0) / 3;
        d +=
          "C" +
          (x0 + s) +
          " " +
          (y0 + dy) +
          " " +
          (x1 + s) +
          " " +
          (y1 - dy) +
          " " +
          x1 +
          " " +
          y1;
      }
      const last = jPts[jPts.length - 1];
      d += "L" + last[0] + " " + (last[1] + 80);
      jB.setAttribute("d", d);
      jD.setAttribute("d", d);
      jLen = jD.getTotalLength();
      (jD as unknown as HTMLElement).style.strokeDasharray = jLen + " " + jLen;
    }

    /* ---------- Doctors ---------- */
    const dport = $("#dport"),
      dinfo = $("#dinfo");
    function countUp() {
      $$("#dStats [data-to]").forEach((n) => {
        const to = +(n as HTMLElement).dataset.to!,
          st = to > 1000 ? to - 40 : 0,
          t0 = performance.now();
        (function f(t: number) {
          const k = Math.min(1, (t - t0) / 1400),
            e = 1 - Math.pow(1 - k, 3);
          n.textContent = String(Math.round(st + (to - st) * e));
          if (k < 1) requestAnimationFrame(f);
        })(t0);
      });
    }
    function fillDoc(k: number) {
      const o = DOC[k];
      const set = (id: string, v: string) => {
        const n = $(id);
        if (n) n.textContent = v;
      };
      set("#dName", o.n);
      set("#dRole", o.r);
      set("#dAbout", o.a);
      const dStats = $("#dStats");
      if (dStats)
        dStats.innerHTML = o.st
          .map(
            (s) =>
              "<div><b>" +
              (typeof s[0] === "number"
                ? '<span data-to="' + s[0] + '">' + s[0] + "</span>"
                : s[0]) +
              (s[1] ? "<sup>" + s[1] + "</sup>" : "") +
              "</b><span>" +
              s[2] +
              "</span></div>",
          )
          .join("");
      const dTl = $("#dTl");
      if (dTl)
        dTl.innerHTML = o.tl
          .map(
            (t) =>
              "<li><small>" +
              t[0] +
              "</small><i></i><div><b>" +
              t[1] +
              "</b><span>" +
              t[2] +
              "</span></div></li>",
          )
          .join("");
      const dimg = $("#dimg") as HTMLImageElement | null;
      if (dimg) {
        dimg.src = o.img;
        dimg.alt = o.n;
      }
      const dgal = $("#dgal");
      if (dgal)
        dgal.innerHTML = o.g
          .map(
            (x) =>
              '<figure><img loading="lazy" src="' +
              x[0] +
              '" alt="' +
              o.n +
              ", " +
              x[1].toLowerCase() +
              '"><figcaption>' +
              x[1] +
              "</figcaption></figure>",
          )
          .join("");
      set("#btx", o.bt);
      $("#bIc")?.setAttribute("href", o.ic);
      const dBook = $("#dBook");
      if (dBook?.firstChild) dBook.firstChild.textContent = o.bk + " ";
      if (dBook) (dBook as HTMLAnchorElement).href = BOOK;
      const dProf = $("#dProf") as HTMLAnchorElement | null;
      if (dProf) dProf.href = o.prof;
      dport?.classList.toggle("an", o.an);
    }
    fillDoc(0);
    $$(".dtab").forEach((b) =>
      on(b, "click", () => {
        if (b.getAttribute("aria-selected") === "true") return;
        $$(".dtab").forEach((x) =>
          x.setAttribute("aria-selected", x === b ? "true" : "false"),
        );
        dport?.classList.add("swap");
        dinfo?.classList.add("swap");
        setTimeout(
          () => {
            fillDoc(+(b as HTMLElement).dataset.k!);
            dport?.classList.remove("swap");
            dinfo?.classList.remove("swap");
            countUp();
          },
          RM ? 0 : 520,
        );
      }),
    );
    let docSeen = false;
    if (dinfo) {
      const dio = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting && !docSeen) {
              docSeen = true;
              countUp();
            }
          }),
        { threshold: 0.3 },
      );
      dio.observe(dinfo);
      cleanups.push(() => dio.disconnect());
    }

    /* ---------- Statement words ---------- */
    const stmt = $("#stmt");
    if (stmt && !stmt.dataset.split) {
      stmt.dataset.split = "1";
      stmt.innerHTML = (stmt.textContent || "")
        .split(/(\*[^*]+\*)/)
        .map((seg) => {
          const em = seg.startsWith("*");
          const s = em ? seg.slice(1, -1) : seg;
          return s
            .split(/(\s+)/)
            .map((w) =>
              /^\s+$/.test(w) || !w
                ? w
                : '<span class="wd' + (em ? " em" : "") + '">' + w + "</span>",
            )
            .join("");
        })
        .join("");
    }
    const wds = $$("#stmt .wd");

    /* ---------- Bento ---------- */
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            if (e.target.classList.contains("t-time")) {
              const tR = $("#tRing");
              if (tR) (tR as HTMLElement).style.strokeDashoffset = "0";
            }
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.4 },
    );
    $$(".t-lock,.t-test,.t-map,.t-time").forEach((t) => io.observe(t));
    cleanups.push(() => io.disconnect());
    if (FINE && !RM)
      $$(".tile").forEach((t) => {
        on(t, "mousemove", (e) => {
          const r = t.getBoundingClientRect(),
            x = ((e as MouseEvent).clientX - r.left) / r.width - 0.5,
            y = ((e as MouseEvent).clientY - r.top) / r.height - 0.5;
          t.style.setProperty("--ry", x * 5 + "deg");
          t.style.setProperty("--rx", -y * 5 + "deg");
        });
        on(t, "mouseleave", () => {
          t.style.setProperty("--ry", "0deg");
          t.style.setProperty("--rx", "0deg");
        });
      });

    /* ---------- CTA ---------- */
    const ctaS = $("#cta"),
      cta = $("#ctaHz");
    if (ctaS) {
      const cio = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) ctaS.classList.add("in");
          }),
        { threshold: 0.3 },
      );
      cio.observe(ctaS);
      cleanups.push(() => cio.disconnect());
    }

    /* ---------- Cursor + magnetic buttons ---------- */
    const curEl = $("#cur"),
      cdot = $("#cdot");
    let mx = -100,
      my = -100,
      cx = -100,
      cy = -100;
    if (FINE && !RM) {
      on(
        window,
        "mousemove",
        (e) => {
          mx = (e as MouseEvent).clientX;
          my = (e as MouseEvent).clientY;
          if (cdot)
            cdot.style.transform = "translate(" + mx + "px," + my + "px)";
          D.body.classList.add("has-cur");
        },
        { passive: true },
      );
      on(D, "mouseover", (e) =>
        curEl?.classList.toggle(
          "big",
          !!(e.target as HTMLElement).closest(
            "a,button,.node,.oi,.panel,.tile,summary",
          ),
        ),
      );
      $$(".mag").forEach((b) => {
        on(b, "mousemove", (e) => {
          const r = b.getBoundingClientRect();
          (b as HTMLElement).style.transform =
            "translate(" +
            ((e as MouseEvent).clientX - r.left - r.width / 2) * 0.22 +
            "px," +
            ((e as MouseEvent).clientY - r.top - r.height / 2) * 0.3 +
            "px)";
        });
        on(b, "mouseleave", () => {
          (b as HTMLElement).style.transform = "";
        });
      });
      cleanups.push(() => D.body.classList.remove("has-cur"));
    }

    /* ---------- Band parallax ---------- */
    const band = $("#band");
    let bpTick = false;
    function updBand() {
      bpTick = false;
      if (!band) return;
      const r = band.getBoundingClientRect(),
        v = (innerHeight - r.top) / (innerHeight + r.height);
      band.style.setProperty("--bp", Math.max(0, Math.min(1, v)).toFixed(3));
    }
    if (!RM) {
      on(
        window,
        "scroll",
        () => {
          if (!bpTick) {
            bpTick = true;
            requestAnimationFrame(updBand);
          }
        },
        { passive: true },
      );
      updBand();
    } else updBand();

    /* ---------- One scroll loop ---------- */
    let alive = true;
    function frame() {
      if (!alive) return;
      const vh = innerHeight;
      if (jw && jD && jS && jLen) {
        const jr = jw.getBoundingClientRect();
        if (jr.top < vh && jr.bottom > 0) {
          const lineY = vh * 0.62 - jr.top,
            p = clamp((lineY - jTop) / (jH - jTop), 0, 1),
            L = p * jLen;
          (jD as unknown as HTMLElement).style.strokeDashoffset = (
            jLen - L
          ).toFixed(1);
          const pt = jD.getPointAtLength(Math.max(0.1, L));
          jS.setAttribute("cx", pt.x.toFixed(1));
          jS.setAttribute("cy", pt.y.toFixed(1));
          jsteps.forEach((s, i) =>
            s.classList.toggle("on", !!(jPts[i] && pt.y >= jPts[i][1] - 6)),
          );
        }
      }
      if (dport) {
        const dr = dport.getBoundingClientRect();
        if (dr.top < vh && dr.bottom > 0 && !RM) {
          const k = dr.top + dr.height / 2 - vh / 2;
          dport.style.setProperty("--py", (k * -0.06).toFixed(1));
          dport.style.setProperty("--dy", (k * 0.12).toFixed(1));
        }
      }
      if (stmt) {
        const s2 = stmt.getBoundingClientRect();
        if (s2.top < vh && s2.bottom > 0) {
          const sp = clamp((vh * 0.85 - s2.top) / (s2.height + vh * 0.3), 0, 1),
            n = Math.round(sp * wds.length);
          wds.forEach((w, i) => w.classList.toggle("on", i < n));
        }
      }
      if (cta) {
        const cr = cta.getBoundingClientRect();
        if (cr.top < vh)
          cta.style.setProperty(
            "--cta",
            String(
              RM
                ? 1
                : clamp((vh - cr.top) / (cr.height + vh * 0.35), 0, 1).toFixed(
                    3,
                  ),
            ),
          );
      }
      if (FINE && !RM && curEl) {
        cx += (mx - cx) * 0.18;
        cy += (my - cy) * 0.18;
        curEl.style.transform =
          "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
      }
      requestAnimationFrame(frame);
    }
    function layout() {
      placeNodes();
      jBuild();
    }
    on(window, "resize", layout);
    (D.fonts && D.fonts.ready ? D.fonts.ready : Promise.resolve()).then(layout);
    layout();
    requestAnimationFrame(frame);

    /* ---------- HERO A slides + STORY loop ---------- */
    const hA = $("#hero") as HTMLElement | null;
    if (hA) {
      const txt = hA.querySelectorAll(".ha-txt"),
        imgs = hA.querySelectorAll(".ha-img"),
        tabs = hA.querySelectorAll(".ha-tab");
      let hcur = 0;
      const T = 7000;
      let ela = 0,
        paused = false;
      function go(i: number) {
        if (i === hcur) return;
        const p = hcur;
        hcur = i;
        ela = 0;
        imgs.forEach((m, k) => {
          m.classList.remove("was");
          if (k === p) m.classList.add("was");
          m.classList.toggle("on", k === i);
        });
        txt.forEach((t, k) => {
          if (k === i) {
            t.classList.add("pre", "on");
            t.removeAttribute("aria-hidden");
            void (t as HTMLElement).offsetWidth;
            t.classList.remove("pre");
          } else {
            t.classList.remove("on");
            t.setAttribute("aria-hidden", "true");
          }
        });
        tabs.forEach((t, k) => {
          t.classList.toggle("on", k === i);
          t.setAttribute("aria-selected", String(k === i));
          (t.querySelector("i") as HTMLElement).style.transform = "scaleX(0)";
        });
        hA!.classList.add("sw");
        setTimeout(() => {
          hA!.dataset.s = String(i);
          hA!.classList.remove("sw");
        }, 420);
      }
      tabs.forEach((t, k) => on(t, "click", () => go(k)));
      const g = hA.querySelector(".ha-grid");
      if (g) {
        on(g, "mouseenter", () => {
          paused = true;
        });
        on(g, "mouseleave", () => {
          paused = false;
        });
      }

      /* story */
      const lp = $("#story") as HTMLElement | null;
      if (lp) {
        const lis = lp.querySelectorAll(".lp-idx li"),
          idx = $("#lpIdx");
        const loopP = $("#lpLoop") as SVGPathElement | null,
          trail = $("#lpTrail") as SVGPathElement | null,
          dot = $("#lpDot"),
          wave = $("#lpWave"),
          tp = $("#lpTP");
        const rB = $("#rB"),
          rBt = $("#rBt"),
          rH = $("#rH"),
          rHb = $("#rHb"),
          rW = $("#rW"),
          rWm = $("#rWm"),
          wl = $("#lpWl");
        const CX = 320,
          CY = 200,
          A = 286;
        const lem = (s: number) => {
          const d = 1 + Math.sin(s) * Math.sin(s);
          return [
            CX + (A * Math.cos(s)) / d,
            CY + (A * Math.sin(s) * Math.cos(s)) / d,
          ] as const;
        };
        if (loopP && !loopP.getAttribute("d")) {
          let d = "";
          for (let i = 0; i <= 240; i++) {
            const s = Math.PI / 2 + (i / 240) * Math.PI * 2,
              q = lem(s);
            d += (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
          }
          loopP.setAttribute("d", d + "Z");
          // The two lobes, for step highlighting: left = psychiatry,
          // right = pulmonology. Static paths, no extra animation.
          const lobe = (from: number) => {
            let ld = "";
            for (let i = 0; i <= 120; i++) {
              const q = lem(from + (i / 120) * Math.PI);
              ld += (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1);
            }
            return ld;
          };
          $("#lpLobeL")?.setAttribute("d", lobe(Math.PI / 2));
          $("#lpLobeR")?.setAttribute("d", lobe(-Math.PI / 2));
        }
        const K = [
          { p: 0, b: 14, h: 72, w: 0.1, a: 24, c: 2.6 },
          { p: 0.75, b: 20, h: 86, w: 0.3, a: 15, c: 4 },
          { p: 1.75, b: 25, h: 108, w: 0.72, a: 12, c: 5.2 },
          { p: 2.7, b: 31, h: 124, w: 0.96, a: 8, c: 6.8 },
          { p: 3.45, b: 12, h: 70, w: 0.14, a: 28, c: 2.2 },
          { p: 4, b: 12, h: 70, w: 0.14, a: 28, c: 2.2 },
        ];
        const sm = (t: number) => t * t * (3 - 2 * t);
        function val(p: number) {
          for (let i = 0; i < K.length - 1; i++) {
            if (p <= K[i + 1].p) {
              const t = sm(clamp((p - K[i].p) / (K[i + 1].p - K[i].p), 0, 1)),
                a = K[i],
                b = K[i + 1];
              const o = { b: 0, h: 0, w: 0, a: 0, c: 0 };
              (["b", "h", "w", "a", "c"] as const).forEach((k) => {
                o[k] = a[k] + (b[k] - a[k]) * t;
              });
              return o;
            }
          }
          return K[K.length - 1];
        }
        const LBL = [
          "Breathing: tight and wheezy",
          "Breathing: quick, on alert",
          "Breathing: fast and shallow",
          "Breathing: slow and steady",
        ];
        let s = Math.PI / 2,
          ph = 0,
          hb = 0,
          curC = -1,
          last = performance.now(),
          seen = false;
        function setC(c: number) {
          if (c === curC) return;
          curC = c;
          lp!.dataset.ch = String(c);
          lis.forEach((li, i) => {
            li.classList.toggle("on", i === c);
            li.classList.toggle("past", i < c);
          });
          if (wl) wl.textContent = LBL[c];
        }
        lis.forEach((li, i) =>
          li.querySelector("button")?.addEventListener("click", () => {
            const r = lp.getBoundingClientRect(),
              Hh = lp.offsetHeight - innerHeight;
            scrollTo({
              top: scrollY + r.top + (Hh * (i + 0.35)) / 4,
              behavior: RM ? "auto" : "smooth",
            });
          }),
        );
        const bl = lp.querySelector(".lp-brain"),
          lu = lp.querySelector(".lp-lungs");
        bl?.classList.add("off");
        lu?.classList.add("off");
        let tpOff = 0;
        function frame2(now: number) {
          if (!alive) return;
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          const hr = hA!.getBoundingClientRect();
          if (!paused && !RM && hr.bottom > 0 && hr.top < innerHeight) {
            ela += dt * 1000;
            if (ela >= T) go((hcur + 1) % 2);
          }
          const ti = tabs[hcur]?.querySelector("i") as HTMLElement | null;
          if (ti)
            ti.style.transform =
              "scaleX(" + Math.min(1, ela / T).toFixed(4) + ")";
          const r = lp!.getBoundingClientRect(),
            vh = innerHeight;
          if (r.top < vh && r.bottom > 0) {
            if (!seen && r.top < vh * 0.6) {
              seen = true;
              lu?.classList.remove("off");
              setTimeout(() => bl?.classList.remove("off"), 350);
            }
            const p = clamp(-r.top / (r.height - vh), 0, 1) * 4,
              c = Math.min(3, Math.floor(p));
            setC(c);
            idx?.style.setProperty("--lp", (p / 4).toFixed(4));
            const v = val(p);
            if (rB) rB.textContent = String(Math.round(v.b));
            if (rH) rH.textContent = String(Math.round(v.h));
            if (rBt)
              rBt.textContent =
                v.b > 22 ? "fast" : v.b > 17 ? "rising" : "steady";
            if (rW)
              rW.textContent =
                v.w > 0.85
                  ? "Very high"
                  : v.w > 0.6
                    ? "High"
                    : v.w > 0.3
                      ? "Rising"
                      : "Low";
            if (rWm) rWm.style.setProperty("--w", v.w.toFixed(3));
            hb += (dt * v.h) / 60;
            const f = hb % 1,
              k = f < 0.14 ? 1 + 0.7 * Math.sin((f / 0.14) * Math.PI) : 1;
            if (rHb) rHb.style.transform = "scale(" + k.toFixed(3) + ")";
            const sp = RM ? 0 : c === 3 ? 0.7 : 0.32 + v.b * 0.06;
            s += dt * sp;
            const q = lem(s);
            dot?.setAttribute("cx", q[0].toFixed(1));
            dot?.setAttribute("cy", q[1].toFixed(1));
            if (trail) {
              const tl = c === 3 ? 1.2 : 0.6 + v.w * 1.6;
              let d = "";
              for (let i = 0; i <= 72; i++) {
                const qq = lem(s - (tl * i) / 72);
                d +=
                  (i ? "L" : "M") + qq[0].toFixed(1) + " " + qq[1].toFixed(1);
              }
              trail.setAttribute("d", d);
            }
            if (tp) {
              tpOff -= dt * (30 + v.b * 2);
              tp.setAttribute("startOffset", String(tpOff % 900));
            }
            if (!RM) ph += dt * (1.2 + v.b * 0.12);
            if (wave) {
              let wd = "";
              for (let x = 0; x <= 640; x += 8) {
                const yy =
                  40 -
                  v.a *
                    Math.sin((x / 640) * v.c * Math.PI * 2 - ph) *
                    (c === 2 ? 1 + 0.25 * Math.sin(x * 0.21 + ph * 3) : 1);
                wd += (x ? "L" : "M") + x + " " + yy.toFixed(1);
              }
              wave.setAttribute("d", wd);
            }
          }
          requestAnimationFrame(frame2);
        }
        requestAnimationFrame(frame2);
      }
    }

    cleanups.push(() => {
      alive = false;
    });
    return () => {
      alive = false;
      cleanups.forEach((f) => f());
    };
  }, []);

  return (
    <div className="dp dp-home" ref={root}>
      <div className="pre" id="pre" aria-hidden="true">
        <div className="pc">
          <svg viewBox="0 0 120 70">
            <defs>
              <clipPath id="pcl">
                <rect x="0" y="0" width="120" height="62" />
              </clipPath>
            </defs>
            <g clipPath="url(#pcl)">
              <circle className="sun" cx="60" cy="62" r="26" fill="#F29D0F" />
            </g>
            <path
              className="ray"
              pathLength="1"
              d="M60 26V6M38 34L26 18M82 34L94 18M24 50L6 44M96 50L114 44"
            />
            <path
              d="M4 62H116"
              stroke="#F6EEE3"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div className="wd">
            Hoping <span>Horizons</span>
          </div>
          <div className="cnt" id="pcnt">
            000
          </div>
        </div>
      </div>

      {/* HERO A: speciality slides */}
      <section className="heroA" id="hero" data-s="0" aria-labelledby="h1">
        <div className="w ha-grid">
          <div className="ha-copy">
            <div className="ha-txts">
              <div className="ha-txt on" data-i="0">
                <span className="kicker fx">
                  Psychiatry · Dr. Pallavi Rajhans
                </span>
                <h1 id="h1">
                  <span className="ln">
                    <span>Care for</span>
                  </span>
                  <span className="ln">
                    <span>
                      how you <span className="it">feel</span>
                    </span>
                  </span>
                </h1>
                <p className="fx d1">
                  Anxiety, low mood, sleep and stress. Unhurried, private
                  conversations with an AIIMS-trained psychiatrist, for adults,
                  elderly, adolescents and women.
                </p>
              </div>
              <div className="ha-txt" data-i="1" aria-hidden="true">
                <span className="kicker">Pulmonology · Dr. Anish Kumar</span>
                <h2 className="h1x">
                  <span className="ln">
                    <span>Care for</span>
                  </span>
                  <span className="ln">
                    <span>
                      how you <span className="it">breathe</span>
                    </span>
                  </span>
                </h2>
                <p>
                  Cough, asthma, COPD, snoring and sleep apnoea. Clear tests and
                  a written plan from a chest physician trained at NITRD, New
                  Delhi.
                </p>
              </div>
            </div>
            <div className="ha-acts fx d2">
              <Link className="btn b-ember mag" href={BOOK}>
                <span className="v0">Book with Dr. Pallavi</span>
                <span className="v1">Book with Dr. Anish</span> {ARR}
              </Link>
              <a className="btn b-line mag" href={TEL}>
                Call {siteConfig.phone.display}
              </a>
            </div>
            <div
              className="ha-tabs fx d3"
              role="tablist"
              aria-label="Choose a speciality"
            >
              <button className="ha-tab on" role="tab" aria-selected="true">
                <i></i>
                <small>01</small>
                <span>
                  For the <em className="it">mind</em>
                </span>
              </button>
              <button className="ha-tab" role="tab" aria-selected="false">
                <i></i>
                <small>02</small>
                <span>
                  For the <em className="it">lungs</em>
                </span>
              </button>
            </div>
          </div>
          <div className="ha-media fx d1">
            <div className="ha-sun" aria-hidden="true"></div>
            <div className="ha-frame">
              <div className="ha-img on">
                <img
                  src="/images/doctors/p-port.jpg"
                  alt="Dr. Pallavi Rajhans, psychiatrist"
                />
              </div>
              <div className="ha-img">
                <img
                  src="/images/doctors/a-port.jpg"
                  alt="Dr. Anish Kumar, chest physician"
                />
              </div>
            </div>
            <div className="ha-card ha-doc">
              <span className="v0">
                <img loading="lazy" src={PALLAVI} alt="" />
                <span>
                  <b>Dr. Pallavi Rajhans</b>
                  <small>MD Psychiatry, AIIMS New Delhi</small>
                </span>
              </span>
              <span className="v1">
                <img loading="lazy" src={ANISH} alt="" />
                <span>
                  <b>Dr. Anish Kumar</b>
                  <small>DNB Respiratory, NITRD New Delhi</small>
                </span>
              </span>
            </div>
            <div className="ha-card ha-cond">
              <small>Often helps with</small>
              <ul className="v0">
                <li>Anxiety</li>
                <li>Depression</li>
                <li>Sleep</li>
                <li>Stress</li>
                <li>OCD</li>
                <li>ADHD</li>
                <li>BPAD</li>
                <li>Women&apos;s Mental Health</li>
              </ul>
              <ul className="v1">
                <li>Asthma</li>
                <li>COPD</li>
                <li>Chronic cough</li>
                <li>Sleep apnoea</li>
                <li>TB care</li>
                <li>Allergies</li>
              </ul>
            </div>
            <div className="ha-card ha-scene">
              <span className="v0">
                <img loading="lazy" src="/images/doctors/p-read.jpg" alt="" />
                <span>Sessions at a calm, unhurried pace</span>
              </span>
              <span className="v1">
                <img loading="lazy" src="/images/doctors/a-xray.jpg" alt="" />
                <span>Reports explained in plain words</span>
              </span>
            </div>
          </div>
        </div>
        <div className="w">
          <div className="ha-trust fx d3">
            <div>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z" />
                <path d="M8.5 12l2.5 2.5 4.5-5" />
              </svg>
              <div>
                <b>Specialist trained</b>
                <span>AIIMS and NITRD, New Delhi</span>
              </div>
            </div>
            <div>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <div>
                <b>Time to talk</b>
                <span>
                  First visits are unhurried,{" "}
                  {siteConfig.visitLengths.psychiatryFirst.replace(
                    "min",
                    "minutes",
                  )}
                </span>
              </div>
            </div>
            <div>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="5" y="10" width="14" height="10" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>
              <div>
                <b>Private by default</b>
                <span>What you share stays here</span>
              </div>
            </div>
            <div>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              <div>
                <b>East of Kailash</b>
                <span>Doctors Plaza, F39</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STORY v4: the loop, with live readouts, scroll scrubbed */}
      <section className="lp" id="story" data-ch="0" aria-labelledby="lp-h">
        <div className="lp-pin">
          <div className="w lp-grid">
            <div className="lp-l">
              <span className="kicker" id="lp-h">
                Why a psychiatrist and a lung specialist?
              </span>
              <ol className="lp-idx" id="lpIdx">
                <li className="on">
                  <button type="button">
                    <span className="n">01</span>
                    <span className="t">
                      It can begin in <span className="it">the lungs.</span>
                    </span>
                  </button>
                  <div className="lp-p">
                    <div>
                      <p>
                        Asthma, COPD, sleep apnoea and a cough that will not
                        settle can affect more than breathing. They can change
                        mood, energy, sleep, concentration and how you feel day
                        to day.
                      </p>
                    </div>
                  </div>
                </li>
                <li>
                  <button type="button">
                    <span className="n">02</span>
                    <span className="t">
                      It can also begin in <span className="it">the mind.</span>
                    </span>
                  </button>
                  <div className="lp-p">
                    <div>
                      <p>
                        Anxiety, panic and stress can cause very real physical
                        symptoms: breathlessness, a tight chest, fast breathing
                        and broken sleep.
                      </p>
                    </div>
                  </div>
                </li>
                <li>
                  <button type="button">
                    <span className="n">03</span>
                    <span className="t">
                      Sometimes, their paths{" "}
                      <span className="it">intersect.</span>
                    </span>
                  </button>
                  <div className="lp-p">
                    <div>
                      <p>
                        Sleep problems, tobacco dependence, unexplained
                        breathlessness and symptoms that are part body, part
                        mind are where the two specialities work most closely
                        together.
                      </p>
                    </div>
                  </div>
                </li>
                <li>
                  <button type="button">
                    <span className="n">04</span>
                    <span className="t">
                      Two specialities.{" "}
                      <span className="it">One connected approach.</span>
                    </span>
                  </button>
                  <div className="lp-p">
                    <div>
                      <p>
                        Dr. Pallavi leads psychiatry and Dr. Anish leads
                        pulmonology, each as an independent specialist. When
                        your symptoms cross over, they plan your care together,
                        with your consent.
                      </p>
                      <Link
                        className="btn b-ember b-sm mag"
                        href="/where-to-start/"
                      >
                        Find where to start {ARR}
                      </Link>
                    </div>
                  </div>
                </li>
              </ol>
            </div>

            <div className="lp-stage" aria-hidden="true">
              <div className="lp-read">
                <div className="rd">
                  <small>Breaths a minute</small>
                  <b id="rB">14</b>
                  <span className="tr" id="rBt">
                    steady
                  </span>
                </div>
                <div className="rd">
                  <small>Heart rate</small>
                  <b id="rH">72</b>
                  <span className="tr">
                    <i className="beat" id="rHb"></i>beats a minute
                  </span>
                </div>
                <div className="rd">
                  <small>Worry</small>
                  <b id="rW">Low</b>
                  <span className="meter">
                    <i id="rWm"></i>
                  </span>
                </div>
              </div>
              <div className="lp-art">
                <svg className="lp-svg" viewBox="0 70 640 260">
                  <defs>
                    <path id="lpLoop" d="" />
                  </defs>
                  <use href="#lpLoop" className="lp-track" />
                  <path id="lpLobeL" className="lp-lobe l" d="" />
                  <path id="lpLobeR" className="lp-lobe r" d="" />
                  <use href="#lpLoop" className="lp-track2" />
                  <text className="lp-words">
                    <textPath href="#lpLoop" id="lpTP">
                      breathlessness · worry · poor sleep · low energy ·
                      breathlessness · worry · poor sleep · low energy ·
                      breathlessness · worry · poor sleep · low energy ·{" "}
                    </textPath>
                  </text>
                  <circle className="lp-alarm" cx="148" cy="200" r="62" />
                  <circle className="lp-alarm a2" cx="148" cy="200" r="62" />
                  <circle className="lp-alarm a3" cx="148" cy="200" r="62" />
                  <use
                    href="#sy-brain"
                    className="ill lp-brain"
                    x="96"
                    y="157"
                    width="104"
                    height="87"
                    style={{ "--sw": "4" } as React.CSSProperties}
                  />
                  <use
                    href="#sy-lungs"
                    className="ill lp-lungs"
                    x="446"
                    y="154"
                    width="100"
                    height="92"
                    style={{ "--sw": "3.8" } as React.CSSProperties}
                  />
                  <path className="lp-wz" d="M560 170q6-7 12 0t12 0" />
                  <path className="lp-wz w2" d="M560 190q6-7 12 0t12 0" />
                  <path className="lp-wz w3" d="M560 210q6-7 12 0t12 0" />
                  <circle className="lp-cross" cx="320" cy="200" r="16" />
                  <text className="lp-lbl l" x="148" y="324">
                    Psychiatry
                  </text>
                  <text className="lp-lbl r" x="492" y="324">
                    Pulmonology
                  </text>
                  <path id="lpTrail" className="lp-trail" d="" />
                  <circle
                    id="lpDot"
                    className="lp-dot"
                    r="7"
                    cx="320"
                    cy="200"
                  />
                  <g className="lp-sun">
                    <circle cx="320" cy="200" r="20" />
                    <path
                      className="lp-rays"
                      d="M320 168v-10M320 232v10M288 200h-10M352 200h10M297 177l-7-7M343 223l7 7M343 177l7-7M297 223l-7 7"
                    />
                  </g>
                </svg>
                <div className="lp-chip k1">
                  <img loading="lazy" src={PALLAVI} alt="" />
                  <span>
                    <small>For the mind</small>
                    <b>Dr. Pallavi Rajhans</b>
                  </span>
                </div>
                <div className="lp-chip k2">
                  <img loading="lazy" src={ANISH} alt="" />
                  <span>
                    <small>For the lungs</small>
                    <b>Dr. Anish Kumar</b>
                  </span>
                </div>
              </div>
              <div className="lp-wave">
                <span className="wl">
                  <i></i>
                  <b id="lpWl">Breathing: steady</b>
                </span>
                <svg viewBox="0 0 640 80" preserveAspectRatio="none">
                  <path id="lpWave" d="" />
                </svg>
              </div>
              <p className="lp-note">An illustration, not a measurement.</p>
            </div>
          </div>
        </div>
      </section>

      <WhoLooksAfter />

      {/* ORBIT: where to start */}
      <section className="orbit-s" id="help" aria-labelledby="ob-h">
        <div className="w">
          <div className="sec-head rv">
            <div>
              <span className="kicker">Where to start</span>
              <h2 className="h2" id="ob-h">
                Not sure who to see? <span className="it">Start here.</span>
              </h2>
            </div>
            <p className="lede">
              Pick what sounds closest. You will see which doctor to start with,
              and when it helps to see both.
            </p>
          </div>
          <div className="orbit" id="orbit">
            <ul className="ol l" id="olL"></ul>
            <div className="orb-ring" id="ring">
              <svg className="rs" viewBox="0 0 600 600" aria-hidden="true">
                <g className="rot">
                  <circle
                    cx="300"
                    cy="300"
                    r="298"
                    fill="none"
                    style={{ stroke: "var(--ghost)" }}
                    strokeWidth="1.5"
                    strokeDasharray="2 8"
                  />
                </g>
                <circle
                  cx="300"
                  cy="300"
                  r="245"
                  fill="none"
                  style={{ stroke: "var(--line)" }}
                  strokeWidth="1.5"
                />
              </svg>
              <div className="core" aria-hidden="true">
                <div className="chalo"></div>
                <svg viewBox="0 0 240 220" style={{ marginTop: "-10%" }}>
                  <use
                    id="cBrain"
                    href="#sy-brain"
                    className="ill"
                    x="10"
                    y="14"
                    width="220"
                    height="183"
                    style={
                      {
                        color: "var(--ember)",
                        "--sw": "3.2",
                      } as React.CSSProperties
                    }
                  />
                  <use
                    id="cLungs"
                    href="#sy-lungs"
                    className="ill"
                    x="0"
                    y="0"
                    width="240"
                    height="220"
                    style={
                      {
                        color: "var(--ember)",
                        "--sw": "3",
                        opacity: "0",
                      } as React.CSSProperties
                    }
                  />
                </svg>
                <span className="clab" id="clab">
                  For the mind
                </span>
              </div>
              <div className="conn" id="conn"></div>
            </div>
            <ul className="ol r" id="olR"></ul>
            <div className="ocard" id="ocard" aria-live="polite"></div>
          </div>
        </div>
      </section>

      {/* SERVICES: two expanding panels */}
      <section className="svc" id="services" aria-labelledby="sv-h">
        <div className="w">
          <div className="sec-head rv">
            <div>
              <span className="kicker">Services</span>
              <h2 className="h2" id="sv-h">
                Care for how you feel and how you{" "}
                <span className="it">breathe</span>
              </h2>
            </div>
            <p className="lede">
              Two specialists, two kinds of care, one front desk. Pick a side to
              open it.
            </p>
          </div>
          <div className="panels" id="panels">
            <div className="panel m on" tabIndex={0}>
              <svg className="pill" viewBox="0 0 240 200" aria-hidden="true">
                <use
                  href="#sy-brain"
                  className="ill"
                  width="240"
                  height="200"
                  style={{ "--sw": "2.4" } as React.CSSProperties}
                />
              </svg>
              <div className="ptop">
                <span>For the mind</span>
              </div>
              <h3>
                Psychiatry and <span className="it">therapy</span>
              </h3>
              <p className="desc">
                Assessment, treatment and talking therapy for adults, elderly
                people, adolescents and women, at a pace that feels right.
              </p>
              <div className="pph">
                <img src="/images/doctors/p-conv.jpg" alt="" loading="lazy" />
              </div>
              <ul>
                <li>
                  <Link href="/psychiatry/psychiatric-assessment/">
                    <small>01</small>Psychiatric assessment{ARR2}
                  </Link>
                </li>
                <li>
                  <Link href="/psychiatry/therapy-and-counselling/">
                    <small>02</small>Therapy and counselling{ARR2}
                  </Link>
                </li>
                <li>
                  <Link href="/psychiatry/medication-review/">
                    <small>03</small>Medication review{ARR2}
                  </Link>
                </li>
                <li>
                  <Link href="/psychiatry/womens-mental-health/">
                    <small>04</small>Women&apos;s mental health{ARR2}
                  </Link>
                </li>
                <li>
                  <Link href="/psychiatry/addiction/">
                    <small>05</small>Addiction and quitting smoking{ARR2}
                  </Link>
                </li>
              </ul>
              <div className="pdoc">
                <img loading="lazy" src={PALLAVI} alt="" />
                <span className="t">
                  <b>Dr. Pallavi Rajhans</b>MD Psychiatry, AIIMS
                </span>
                <Link className="btn b-cream" href={BOOK}>
                  Book {ARR}
                </Link>
              </div>
            </div>
            <div className="panel l" tabIndex={0}>
              <svg className="pill" viewBox="0 0 240 220" aria-hidden="true">
                <use
                  href="#sy-lungs"
                  className="ill"
                  width="240"
                  height="220"
                  style={{ "--sw": "2.4" } as React.CSSProperties}
                />
              </svg>
              <div className="ptop">
                <span>For the lungs</span>
              </div>
              <h3>
                Lungs and <span className="it">breathing</span>
              </h3>
              <p className="desc">
                Diagnosis and long-term care for breathing problems, with tests
                arranged so you do not have to chase them.
              </p>
              <div className="pph">
                <img
                  src="/images/doctors/a-inhaler.jpg"
                  alt=""
                  loading="lazy"
                />
              </div>
              <ul>
                <li>
                  <Link href="/pulmonology/lung-assessment/">
                    <small>01</small>Lung assessment{ARR2}
                  </Link>
                </li>
                <li>
                  <Link href="/pulmonology/inhaler-and-medicine-review/">
                    <small>02</small>Inhaler and medicine review{ARR2}
                  </Link>
                </li>
                <li>
                  <Link href="/pulmonology/breathing-tests/">
                    <small>03</small>Lung function test referral{ARR2}
                  </Link>
                </li>
                <li>
                  <Link href="/pulmonology/sleep-study/">
                    <small>04</small>Sleep study referral{ARR2}
                  </Link>
                </li>
                <li>
                  <Link href="/pulmonology/procedures/">
                    <small>05</small>Procedures, arranged when needed{ARR2}
                  </Link>
                </li>
              </ul>
              <div className="pdoc">
                <img loading="lazy" src={ANISH} alt="" />
                <span className="t">
                  <b>Dr. Anish Kumar</b>DNB Respiratory Medicine, NITRD
                </span>
                <Link className="btn b-ink" href={BOOK}>
                  Book {ARR}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BAND: pause photo */}
      <section className="band" id="band" aria-label="A pause">
        <img
          src="/images/scenes/b-breathe.jpg"
          alt="A woman sitting by a window with her eyes closed, one hand on her chest, breathing slowly"
          loading="lazy"
        />
        <div className="w">
          <p className="bq rv">
            <span className="it">Pause.</span> Notice your breath. Then let us
            help with the rest.
          </p>
        </div>
      </section>

      {/* BREATHE: pacer with breathing lungs */}
      <section className="breathe" id="breathe" aria-labelledby="br-h">
        <div className="w br-grid">
          <div className="rv">
            <span className="kicker">Try it now · one minute</span>
            <h2 className="h2" id="br-h" style={{ marginTop: "18px" }}>
              Slow breathing helps the{" "}
              <span className="it">mind and the lungs</span>
            </h2>
            <p className="lede">
              Both our doctors teach this: for anxious moments, and for people
              learning to manage breathlessness. Breathe in as the circle grows,
              hold, and breathe out as it shrinks.
            </p>
            <div className="acts">
              <button className="btn b-cream mag" id="brGo">
                Start breathing{" "}
                <span className="ar" aria-hidden="true">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
              </button>
              <Link className="btn b-ghost-d" href="/contact/">
                Talk to a doctor
              </Link>
            </div>
            <p className="safe">
              If you feel dizzy, stop and breathe normally. This is a simple
              relaxation exercise, not a treatment.
            </p>
          </div>
          <div className="pacer" id="pacer" aria-live="polite">
            <span className="rg r1"></span>
            <span className="rg r2"></span>
            <span className="rg r3"></span>
            <svg className="prog" viewBox="0 0 100 100" aria-hidden="true">
              <circle
                cx="50"
                cy="50"
                r="49"
                style={{ stroke: "rgba(246,238,227,.14)" }}
              />
              <circle
                id="brRing"
                cx="50"
                cy="50"
                r="49"
                style={{ stroke: "var(--amber)" }}
                strokeDasharray="307.9"
                strokeDashoffset="307.9"
                strokeLinecap="round"
              />
            </svg>
            <div className="orb" id="orb">
              <svg viewBox="0 0 240 220" aria-hidden="true">
                <use
                  href="#sy-lungs"
                  className="ill"
                  width="240"
                  height="220"
                  style={
                    {
                      "--sw": "3.4",
                      "--lf": "rgba(246,238,227,.08)",
                    } as React.CSSProperties
                  }
                />
              </svg>
            </div>
            <div className="ph">
              <b id="brPh">Ready when you are</b>
              <span id="brCt">In 4 · Hold 4 · Out 6</span>
            </div>
          </div>
        </div>
      </section>

      {/* JOURNEY: path drawn on scroll */}
      <section className="journey" id="journey" aria-labelledby="jr-h">
        <div className="w">
          <div className="sec-head rv">
            <div>
              <span className="kicker">Your first visit</span>
              <h2 className="h2" id="jr-h">
                From first call to <span className="it">follow-up</span>
              </h2>
            </div>
            <p className="lede">
              Six simple steps. Nothing is rushed, and you always know what
              happens next.
            </p>
          </div>
          <div className="jwrap" id="jwrap">
            <svg className="jsvg" id="jsvg" aria-hidden="true">
              <path className="base" id="jBase" />
              <path className="draw" id="jDraw" />
              <circle className="js-sun" id="jSun" r="13" />
            </svg>
            <div className="jstep">
              <span className="jnode">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                </svg>
              </span>
              <div className="jcard">
                <div className="jimg">
                  <img src="/images/scenes/b-call.jpg" alt="" loading="lazy" />
                </div>
                <span className="big">01</span>
                <span className="jn">Step one</span>
                <h3>Book</h3>
                <p>
                  Call, WhatsApp or book online. We confirm your time by phone.
                </p>
              </div>
            </div>
            <div className="jstep">
              <span className="jnode">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17M3 21h18M14 12h.01" />
                </svg>
              </span>
              <div className="jcard">
                <div className="jimg">
                  <img src="/images/scenes/b-desk.jpg" alt="" loading="lazy" />
                </div>
                <span className="big">02</span>
                <span className="jn">Step two</span>
                <h3>Arrive</h3>
                <p>
                  Come ten minutes early with old reports and a list of your
                  medicines.
                </p>
              </div>
            </div>
            <div className="jstep">
              <span className="jnode">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 5h16v11H9l-5 4z" />
                  <path d="M8 9h8M8 12h5" />
                </svg>
              </span>
              <div className="jcard">
                <div className="jimg">
                  <img src="/images/doctors/p-conv.jpg" alt="" loading="lazy" />
                </div>
                <span className="big">03</span>
                <span className="jn">Step three</span>
                <h3>We listen</h3>
                <p>Your doctor hears your whole story before anything else.</p>
              </div>
            </div>
            <div className="jstep">
              <span className="jnode">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M6 3v6a4 4 0 0 0 8 0V3M10 13v3a5 5 0 0 0 10 0v-2" />
                  <circle cx="20" cy="12" r="2" />
                </svg>
              </span>
              <div className="jcard">
                <div className="jimg">
                  <img src="/images/scenes/b-blood.jpg" alt="" loading="lazy" />
                </div>
                <span className="big">04</span>
                <span className="jn">Step four</span>
                <h3>We examine</h3>
                <p>
                  A careful check. Blood samples can be taken here if needed.
                </p>
              </div>
            </div>
            <div className="jstep">
              <span className="jnode">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M9 3h6v3H9zM7 4.5H5V21h14V4.5h-2M8.5 13l2.5 2.5 4.5-5" />
                </svg>
              </span>
              <div className="jcard">
                <div className="jimg">
                  <img src="/images/doctors/a-plan.jpg" alt="" loading="lazy" />
                </div>
                <span className="big">05</span>
                <span className="jn">Step five</span>
                <h3>Your plan</h3>
                <p>
                  A written plan in plain words, with time for your questions.
                </p>
              </div>
            </div>
            <div className="jstep">
              <span className="jnode">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4" />
                </svg>
              </span>
              <div className="jcard">
                <div className="jimg">
                  <img src="/images/scenes/b-after.jpg" alt="" loading="lazy" />
                </div>
                <span className="big">06</span>
                <span className="jn">Step six</span>
                <h3>Follow-up</h3>
                <p>Regular reviews to see how you are doing and adjust care.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DOCTORS */}
      <section className="docs" id="doctors" aria-labelledby="dc-h">
        <div className="w">
          <div className="rv">
            <span className="kicker">Your doctors</span>
            <h2 className="h2" id="dc-h" style={{ marginTop: "18px" }}>
              The same two faces at <span className="it">every visit</span>
            </h2>
          </div>
          <div className="dtabs" role="tablist" aria-label="Choose a doctor">
            <button className="dtab" role="tab" aria-selected="true" data-k="0">
              <img loading="lazy" src={PALLAVI} alt="" />
              Dr. Pallavi Rajhans
            </button>
            <button
              className="dtab"
              role="tab"
              aria-selected="false"
              data-k="1"
            >
              <img loading="lazy" src={ANISH} alt="" />
              Dr. Anish Kumar
            </button>
          </div>
          <div className="dpanel" role="tabpanel">
            <div className="dport" id="dport">
              <span className="dsun"></span>
              <div className="darch">
                <img
                  loading="lazy"
                  id="dimg"
                  src="/images/doctors/p-port.jpg"
                  alt="Dr. Pallavi Rajhans"
                />
              </div>
              <div className="dbadge" aria-hidden="true">
                <svg className="tx" viewBox="0 0 150 150">
                  <defs>
                    <path
                      id="bdp"
                      d="M75 75m-56 0a56 56 0 1 1 112 0a56 56 0 1 1-112 0"
                    />
                  </defs>
                  <text>
                    <textPath href="#bdp" id="btx">
                      Psychiatry · AIIMS New Delhi · Psychiatry · AIIMS ·
                    </textPath>
                  </text>
                </svg>
                <svg className="ic" viewBox="0 0 240 220">
                  <use
                    id="bIc"
                    href="#sy-brain"
                    className="ill"
                    width="240"
                    height="200"
                    style={{ "--sw": "9" } as React.CSSProperties}
                  />
                </svg>
              </div>
            </div>
            <div className="dinfo" id="dinfo">
              <h3 id="dName">Dr. Pallavi Rajhans</h3>
              <p className="role" id="dRole">
                Founder and Consultant Psychiatrist
              </p>
              <p className="about" id="dAbout"></p>
              <div className="stats" id="dStats"></div>
              <ul className="tl" id="dTl"></ul>
              <div className="dgal" id="dgal"></div>
              <div className="acts">
                <Link className="btn b-ember mag" href={BOOK} id="dBook">
                  Book with Dr. Pallavi {ARR}
                </Link>
                <Link
                  className="btn b-line"
                  href="/doctors/dr-pallavi-rajhans/"
                  id="dProf"
                >
                  Full profile
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DUO: two specialists together */}
      <section className="duo" aria-labelledby="du-h">
        <div className="w duo-g">
          <figure className="duo-a rv">
            <img
              src="/images/team/t-door.jpg"
              alt="Dr. Pallavi Rajhans and Dr. Anish Kumar at the clinic door"
              loading="lazy"
            />
          </figure>
          <div className="duo-t rv">
            <span className="kicker">One clinic, two specialists</span>
            <h2 className="h2" id="du-h" style={{ marginTop: "18px" }}>
              When the mind and the lungs{" "}
              <span className="it">talk to each other</span>
            </h2>
            <p className="lede" style={{ marginTop: "22px" }}>
              Anxiety can feel like breathlessness. Long-term breathing problems
              can weigh on mood. Here a psychiatrist and a chest physician work
              under one roof, so they can compare notes on your care when both
              matter.
            </p>
            <figure className="duo-b">
              <img
                src="/images/team/t-talk.jpg"
                alt="Dr. Pallavi Rajhans and Dr. Anish Kumar discussing care at a table"
                loading="lazy"
              />
              <figcaption>
                Talking through a plan together, in plain words.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* STATEMENT */}
      <section className="stmt" aria-label="How we work">
        <div className="w">
          <p id="stmt">
            We keep visits *unhurried,* explain things in *plain words,* and see
            you as a *whole person,* not a list of symptoms.
          </p>
          <div className="sig">
            <span className="avs">
              <img loading="lazy" src={PALLAVI} alt="" />
              <img loading="lazy" src={ANISH} alt="" />
            </span>
            Dr. Pallavi Rajhans and Dr. Anish Kumar
          </div>
        </div>
      </section>

      {/* BENTO */}
      <section className="bento-s" aria-labelledby="bn-h">
        <div className="w">
          <div className="sec-head rv">
            <div>
              <span className="kicker">The clinic</span>
              <h2 className="h2" id="bn-h">
                A small clinic, so nobody feels{" "}
                <span className="it">rushed</span>
              </h2>
            </div>
            <p className="lede">
              What to expect when you visit Doctors Plaza, East of Kailash.
            </p>
          </div>
          <div className="bento" id="bento">
            <div className="tile t-photo rv">
              <img
                loading="lazy"
                src="/images/team/t-talk.jpg"
                alt="Dr. Pallavi Rajhans speaking at a public event"
              />
              <div className="cap">
                <h3>Talking openly about mental health</h3>
                <p>
                  Dr. Pallavi speaks at public events to make care easier to ask
                  for.
                </p>
              </div>
            </div>
            <div className="tile t-clock rv">
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r="56"
                  fill="none"
                  stroke="rgba(246,238,227,.25)"
                  strokeWidth="1.5"
                />
                <g
                  id="ticks"
                  stroke="rgba(246,238,227,.5)"
                  strokeWidth="2"
                  strokeLinecap="round"
                ></g>
                <path
                  id="hH"
                  className="hand"
                  d="M60 60V32"
                  stroke="#F29D0F"
                  strokeWidth="4"
                />
                <path
                  id="hM"
                  className="hand"
                  d="M60 60V18"
                  stroke="#F6EEE3"
                  strokeWidth="2.5"
                />
                <circle cx="60" cy="60" r="4" fill="#F29D0F" />
              </svg>
              <div>
                <span className="live">
                  <span className="dot" id="dotB"></span>
                  <span id="liveB1">Right now</span>
                </span>
                <b id="liveB2">Clinic hours</b>
                <p id="liveB3">OPD hours in India time</p>
              </div>
            </div>
            <div className="tile t-time rv">
              <div className="ringw">
                <svg viewBox="0 0 120 120" aria-hidden="true">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="rgba(43,38,32,.15)"
                    strokeWidth="6"
                  />
                  <circle
                    id="tRing"
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#2B2620"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="326.7"
                    strokeDashoffset="326.7"
                    style={{ transition: "stroke-dashoffset 2s var(--ease)" }}
                  />
                </svg>
                <b>30 to 40</b>
              </div>
              <p>
                minutes for a first psychiatry visit, so there is time for your
                whole story.
              </p>
            </div>
            <div className="tile t-lock rv">
              <svg
                viewBox="0 0 48 56"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path className="sh" d="M14 26V16a10 10 0 0 1 20 0v10" />
                <rect
                  x="6"
                  y="26"
                  width="36"
                  height="26"
                  rx="6"
                  fill="#FCEBD0"
                />
                <path d="M24 36v6" />
              </svg>
              <h3>Confidential</h3>
              <p>What you share stays between you and your doctor.</p>
            </div>
            <div className="tile t-test rv">
              <div className="vials" aria-hidden="true">
                <i
                  style={
                    { height: "70px", "--f": "62%" } as React.CSSProperties
                  }
                ></i>
                <i
                  style={
                    {
                      height: "62px",
                      "--f": "48%",
                      transitionDelay: ".15s",
                    } as React.CSSProperties
                  }
                ></i>
                <i
                  style={
                    { height: "70px", "--f": "70%" } as React.CSSProperties
                  }
                ></i>
                <i
                  style={
                    { height: "56px", "--f": "40%" } as React.CSSProperties
                  }
                ></i>
              </div>
              <div>
                <h3>Blood tests without a second trip</h3>
                <p>
                  Samples are taken at your visit, or at home through our
                  partner lab.
                </p>
              </div>
            </div>
            <div className="tile t-online rv">
              <svg
                viewBox="0 0 200 150"
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="30" y="14" width="140" height="92" rx="8" />
                <path d="M14 118h172l-10 14H24z" />
                <circle cx="76" cy="54" r="14" fill="#F29D0F" stroke="none" />
                <path d="M58 92c2-12 10-18 18-18s16 6 18 18" />
                <circle cx="132" cy="50" r="10" />
                <path d="M118 82c2-9 8-13 14-13s12 4 14 13" />
                <circle className="cd" cx="100" cy="60" r="3" stroke="none" />
                <circle
                  className="cd c2"
                  cx="108"
                  cy="60"
                  r="3"
                  stroke="none"
                />
                <circle className="cd c3" cx="92" cy="60" r="3" stroke="none" />
              </svg>
              <div>
                <h3>Online consultations</h3>
                <p>
                  When a visit is hard, follow-ups can happen on video. We still
                  prefer to meet in person first.
                </p>
              </div>
            </div>
            <div className="tile t-map rv">
              <svg
                viewBox="0 0 700 250"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <g fill="#E3D5C3">
                  <rect x="20" y="20" width="150" height="80" rx="10" />
                  <rect x="200" y="20" width="120" height="80" rx="10" />
                  <rect x="350" y="20" width="170" height="80" rx="10" />
                  <rect x="550" y="20" width="140" height="80" rx="10" />
                  <rect x="20" y="140" width="110" height="100" rx="10" />
                  <rect x="160" y="140" width="200" height="100" rx="10" />
                  <rect x="390" y="140" width="130" height="100" rx="10" />
                  <rect x="550" y="140" width="140" height="100" rx="10" />
                </g>
                <g stroke="#FFFFFF" strokeWidth="16">
                  <path d="M0 120H700" />
                  <path d="M185 0V250" />
                  <path d="M535 0V250" />
                  <path d="M335 0V120" />
                </g>
                <path
                  className="route"
                  pathLength="1"
                  d="M60 120H185V60H335V120H455V180"
                />
                <circle
                  className="ping"
                  cx="455"
                  cy="190"
                  r="14"
                  fill="#9A5208"
                  opacity=".5"
                />
                <circle
                  cx="455"
                  cy="190"
                  r="10"
                  fill="#9A5208"
                  stroke="#fff"
                  strokeWidth="4"
                />
              </svg>
              <div className="mcap">
                <b>Doctors Plaza, F39</b>East of Kailash, New Delhi
              </div>
              <a
                className="btn b-ember mbtn"
                href={DIRS}
                target="_blank"
                rel="noopener noreferrer"
              >
                Directions
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* LIBRARY */}
      <section className="lib" aria-labelledby="lb-h">
        <div className="w">
          <div className="sec-head rv">
            <div>
              <span className="kicker">Patient guides</span>
              <h2 className="h2" id="lb-h">
                Plain explanations, written by our{" "}
                <span className="it">doctors</span>
              </h2>
            </div>
            <p className="lede">
              Practical, reviewed guides to help you understand what you are
              feeling.
            </p>
          </div>
          <div className="lgrid">
            <Link className="post rv" href="/patient-guides/stress-vs-anxiety/">
              <div className="cov k1">
                <img
                  src="/images/scenes/b-journal.jpg"
                  alt="An open notebook and a cup of chamomile tea"
                  loading="lazy"
                />
              </div>
              <span className="cat">Mental health</span>
              <h3>What is the difference between stress and anxiety?</h3>
              <span className="meta">
                Dr. Pallavi Rajhans · 13 May 2025 · 6 min read
              </span>
            </Link>
            <Link className="post rv" href="/patient-guides/">
              <div className="cov k2">
                <img
                  src="/images/scenes/b-spacer.jpg"
                  alt="An inhaler with a spacer"
                  loading="lazy"
                />
              </div>
              <span className="cat">Planned topic</span>
              <h3>Using your inhaler the right way</h3>
              <span className="meta">Dr. Anish Kumar · draft for review</span>
            </Link>
            <Link className="post rv" href="/patient-guides/">
              <div className="cov k3">
                <img
                  src="/images/scenes/b-sleep.jpg"
                  alt="A quiet bedside at night"
                  loading="lazy"
                />
              </div>
              <span className="cat">Planned topic</span>
              <h3>Snoring, tiredness and sleep apnoea</h3>
              <span className="meta">Dr. Anish Kumar · draft for review</span>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq" id="faq" aria-labelledby="fq-h">
        <div className="w faq-grid">
          <div className="rv">
            <span className="kicker">Questions</span>
            <h2 className="h2" id="fq-h" style={{ marginTop: "18px" }}>
              What people ask <span className="it">first</span>
            </h2>
            <div className="crisis" role="note">
              <b>Need help right now?</b>
              <p>
                We are an outpatient clinic and cannot give emergency care. In a
                medical emergency, call <a href="tel:108">108</a> or{" "}
                <a href="tel:112">112</a>. For mental health support at any
                hour, call <a href="tel:14416">Tele-MANAS</a>, free.
              </p>
              <div className="nums">
                <span>108</span>
                <span>112</span>
                <span>Tele-MANAS 14416</span>
              </div>
            </div>
          </div>
          <div className="rv">
            <details open>
              <summary>What happens at my first psychiatry visit? {PM}</summary>
              <p className="a">
                Dr. Pallavi asks about your concerns, your health history and
                your daily life. The first visit usually takes 30 to 40 minutes.
                You leave with a clear plan, which may include therapy, medicine
                or both.
              </p>
            </details>
            <details>
              <summary>
                Will I be given medicine at the first visit? {PM}
              </summary>
              <p className="a">
                Not always. Your doctor decides after examining you, explains
                why, and talks through every option with you before anything is
                prescribed.
              </p>
            </details>
            <details>
              <summary>Is my treatment confidential? {PM}</summary>
              <p className="a">
                Yes. Consultations and records are confidential. The only
                exception is when the law requires us to act, for example if
                someone is at risk of harm.
              </p>
            </details>
            <details>
              <summary>When should I see a lung specialist? {PM}</summary>
              <p className="a">
                If you have a cough lasting more than three weeks,
                breathlessness, wheezing, chest tightness, loud snoring with
                daytime tiredness, or a history of smoking.
              </p>
            </details>
            <details>
              <summary>Can I see both doctors on the same day? {PM}</summary>
              <p className="a">
                Ask when you book and we will try to arrange it
              </p>
            </details>
            <details>
              <summary>Do you accept insurance? {PM}</summary>
              <p className="a">
                Not at the moment. We can provide bills and prescriptions for
                your own claims.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* VISIT */}
      <section className="visit" id="visit" aria-labelledby="vs-h">
        <div className="w visit-grid">
          <div className="rv">
            <span className="kicker">Visit us</span>
            <h2 className="h2" id="vs-h" style={{ marginTop: "18px" }}>
              Doctors Plaza, <span className="it">East of Kailash</span>
            </h2>
            <p className="addr">
              F39, Doctors Plaza, East of Kailash,
              <br />
              New Delhi 110065
            </p>
            <span className="live">
              <span className="dot" id="dotV"></span>
              <span id="liveV">Checking hours</span>
            </span>
            <div className="facts-d">
              <span>Floor F39</span>
              <span>Lift</span>
              <span>Parking</span>
            </div>
            <div className="acts">
              <Link className="btn b-cream mag" href={BOOK}>
                Book a visit {ARR}
              </Link>
              <a
                className="btn b-ghost-d"
                href={DIRS}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
              </a>
            </div>
            <div className="phones">
              <div>
                <small>Clinic and psychiatry</small>
                <b>
                  <a href={TEL}>{siteConfig.phone.display}</a>
                </b>
              </div>
              <div>
                <small>Pulmonology</small>
                <b>
                  <a href={TEL}>{siteConfig.phone.display}</a>
                </b>
              </div>
            </div>
          </div>
          <div className="vside rv">
            <div className="hours" id="hours">
              <h3>OPD hours</h3>
              {hoursGroups().map((g) => (
                <div className="hr" key={g.days} data-d={g.dow.join(",")}>
                  <span>{g.days}</span>
                  <span>{g.text.replace(" and ", ", ")}</span>
                </div>
              ))}
              {closedDays().map((d) => (
                <div
                  className="hr"
                  key={d}
                  data-d={String((DAY_NAMES.indexOf(d as never) + 1) % 7)}
                >
                  <span>{d}</span>
                  <span>Closed</span>
                </div>
              ))}
              <div className="hr" data-d="">
                <span>Dr. Anish</span>
                <span>By appointment</span>
              </div>
              <p className="note">
                Dr. Pallavi consults in clinic hours. Dr. Anish sees patients on
                appointment basis only · Times shown in India time.
              </p>
            </div>
            <div className="vmap">
              <GmapEmbed />
              <div className="mcap">
                <b>Doctors Plaza, F39</b>East of Kailash, New Delhi
              </div>
              <a
                className="btn b-ember mbtn"
                href={DIRS}
                target="_blank"
                rel="noopener noreferrer"
              >
                Directions
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta" id="cta" aria-labelledby="ct-h">
        <div className="w">
          <h2 id="ct-h">
            <span className="ln">
              <span>Start with a</span>
            </span>
            <span className="ln">
              <span>
                <span className="it">conversation</span>
              </span>
            </span>
          </h2>
          <p className="lede">
            Call, WhatsApp or book online. We will confirm your time during
            clinic phone hours.
          </p>
          <div className="acts">
            <Link className="btn b-ember mag" href={BOOK}>
              Book a visit {ARR}
            </Link>
            <a className="btn b-line mag" href={TEL}>
              Call {siteConfig.phone.display}
            </a>
          </div>
        </div>
        <div className="hz" id="ctaHz" aria-hidden="true">
          <svg viewBox="0 0 640 320">
            <g
              className="crays"
              style={{
                stroke: "var(--amber)",
                strokeWidth: "5",
                strokeLinecap: "round",
              }}
            >
              <path d="M320 120V70M220 147L195 104M420 147L445 104M147 220L104 195M493 220L536 195M120 320H70M520 320H570" />
            </g>
            <circle
              className="csun"
              cx="320"
              cy="320"
              r="170"
              style={{ fill: "var(--amber)" }}
            />
          </svg>
        </div>
      </section>

      <div className="cur" id="cur" aria-hidden="true"></div>
      <div className="cdot" id="cdot" aria-hidden="true"></div>
    </div>
  );
}
