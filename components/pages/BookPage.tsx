"use client";

import { useEffect, useRef } from "react";
import { siteConfig } from "@/lib/site-config";
import {
  DAYS,
  bookingDays,
  dayHours,
  isAppointmentOnly,
  slotLabel,
  bookingValuesFromFormData,
  validateBooking,
  normalizePhone,
  FOR_CHILD,
  type BookingError,
} from "@/lib/booking";
import { bookingWhatsappUrl } from "@/lib/whatsapp";
import { trackEvent } from "@/lib/analytics";

// Book a visit page, with the WhatsApp submit on top.

const TEL = `tel:${siteConfig.phone.e164}`;
const WA = `https://wa.me/${siteConfig.whatsappNumber}`;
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
const WA_ICON = (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" />
    <path d="M9 10c0 3 2 5 5 5l1-1.5-2-1-1 1c-1-.5-1.5-1-2-2l1-1-1-2z" />
  </svg>
);
const DN = [...DAYS];
const CONSENT_TEXT =
  "I agree to be contacted by phone or WhatsApp about this appointment, and to the clinic's privacy policy.";
const CONSENT_CHILD =
  "I am the parent or guardian and I agree to be contacted by phone or WhatsApp about this appointment, and to the clinic's privacy policy.";

// error.field -> { anchor (summary links + focus), errx (inline error id) }
const FIELD: Record<string, { a: string; e?: string }> = {
  doctor: { a: "#f-who", e: "#errWho" },
  mode: { a: "#f-who", e: "#errWho" },
  day: { a: "#days", e: "#errDay" },
  time: { a: "#slots", e: "#errTime" },
  prefDay: { a: "#lPrefDay" },
  name: { a: "#lName" },
  phone: { a: "#lPhone" },
  guardian: { a: "#lGuard" },
  consent: { a: "#lCons", e: "#errCons" },
};

const anchorFor = (field: string) => FIELD[field]?.a ?? "#fm";

export function BookPage({
  initialErrors = [],
}: {
  initialErrors?: BookingError[];
}) {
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
      { threshold: 0.05 },
    );
    $$(".rv,.rvg").forEach((x) => io.observe(x));

    const days = $("#days"),
      slots = $("#slots"),
      S: {
        doc: string | null;
        mode: string;
        day: string | null;
        time: string | null;
      } = { doc: null, mode: "In person", day: null, time: null };

    /* day cards: next 7 days in IST, closed days from siteConfig.hours */
    for (const d of bookingDays()) {
      const lab = document.createElement("label");
      lab.className = "opt";
      lab.innerHTML = `<input type="radio" name="day" value="${d.iso}"${d.closed ? " disabled" : ""}><span><small>${DN[d.dow]}</small><b>${d.date}</b><small>${d.closed ? "Closed" : d.month}</small></span>`;
      lab.dataset.w = String(d.dow);
      lab.dataset.t = `${DN[d.dow]} ${d.date} ${d.month}`;
      days.appendChild(lab);
    }

    const sum = () => {
      const L = $$("#sum li"),
        v = [S.doc, S.mode, S.day, S.time];
      L.forEach((li, i) => {
        li.querySelector("b")!.textContent = v[i] || "Not picked";
        li.classList.toggle("empty", !v[i]);
      });
    };
    /* appointment-only doctor (Dr. Anish): no fixed slots, free fields */
    const appt = $("#appt"),
      fixed = $("#fixedWhen"),
      prefDay = $('input[name="prefDay"]') as HTMLInputElement,
      prefTime = $('input[name="prefTime"]') as HTMLInputElement;
    const applyDoc = () => {
      const ao = !!S.doc && isAppointmentOnly(S.doc);
      appt.hidden = !ao;
      fixed.hidden = ao;
      if (ao) {
        S.day = prefDay.value.trim()
          ? prefDay.value.trim() + " (to be confirmed)"
          : null;
        S.time = prefTime.value.trim() || null;
      } else {
        const d = $('input[name="day"]:checked', days) as HTMLInputElement;
        const t = $('input[name="time"]:checked', slots) as HTMLInputElement;
        S.day = d ? d.closest<HTMLElement>(".opt")!.dataset.t! : null;
        S.time = t ? t.value : null;
      }
      sum();
    };
    on(prefDay, "input", applyDoc);
    on(prefTime, "input", applyDoc);
    $$('input[name="doctor"]').forEach((r) =>
      on(r, "change", () => {
        S.doc = (r as HTMLInputElement).value;
        applyDoc();
      }),
    );
    $$('input[name="mode"]').forEach((r) =>
      on(r, "change", () => {
        S.mode = (r as HTMLInputElement).value;
        sum();
      }),
    );
    $$("#days .opt").forEach((lab) =>
      on(lab.querySelector("input")!, "change", () => {
        S.day = lab.dataset.t!;
        S.time = null;
        const h = dayHours(+lab.dataset.w!)!;
        slots.innerHTML = "";
        for (const ses of h)
          for (let t = ses[0]; t < ses[1]; t += 0.5) {
            const l = slotLabel(t),
              s = document.createElement("label");
            s.className = "opt";
            s.innerHTML = `<input type="radio" name="time" value="${l}"><span>${l}</span>`;
            slots.appendChild(s);
          }
        $$('input[name="time"]', slots).forEach((r) =>
          on(r, "change", () => {
            S.time = (r as HTMLInputElement).value;
            sum();
          }),
        );
        sum();
      }),
    );

    /* visit-for: guardian field + consent wording for a child */
    const forSel = $('select[name="for"]') as HTMLSelectElement,
      lGuard = $("#lGuard"),
      consT = $("#consT"),
      guardIn = $('input[name="guardian"]') as HTMLInputElement;
    const applyFor = () => {
      const child = forSel.value === FOR_CHILD;
      lGuard.hidden = !child;
      consT.textContent = child ? CONSENT_CHILD : CONSENT_TEXT;
      if (!child) guardIn.value = "";
      lGuard.classList.remove("bad");
    };
    on(forSel, "change", applyFor);
    applyFor();

    const nm = $('input[name="name"]') as HTMLInputElement,
      ph = $('input[name="phone"]') as HTMLInputElement;
    [nm, ph].forEach((x) => {
      on(x, "blur", () => {
        x.closest("label")!.classList.toggle(
          "bad",
          x === nm ? nm.value.trim().length < 2 : !normalizePhone(ph.value),
        );
      });
      on(x, "input", () => x.closest("label")!.classList.remove("bad"));
    });
    on(ph, "input", () => {
      let d = ph.value.replace(/\D/g, "");
      if (d.length > 10 && d.startsWith("91")) d = d.slice(2);
      else if (d.length === 11 && d.startsWith("0")) d = d.slice(1);
      ph.value = d.slice(0, 10);
    });

    /* error summary: role=alert, focus moves, each item links to its field */
    const esum = $("#esum"),
      esumL = $("#esumL");
    on(esum, "click", (e) => {
      const a = (e.target as HTMLElement).closest("a");
      if (!a) return;
      e.preventDefault();
      const t = $(a.getAttribute("href")!);
      t?.scrollIntoView({ block: "center", behavior: "smooth" });
      (
        t?.querySelector(
          "input:not(:disabled),select,textarea",
        ) as HTMLElement | null
      )?.focus({ preventScroll: true });
    });
    const markInline = (errors: BookingError[]) => {
      $$(".errx.on").forEach((x) => x.classList.remove("on"));
      $$(".fld label.bad").forEach((x) => x.classList.remove("bad"));
      for (const er of errors) {
        const f = FIELD[er.field];
        if (!f) continue;
        if (f.e) {
          const n = $(f.e);
          n.textContent = er.message;
          n.classList.add("on");
        } else {
          const lab = $(f.a).closest("label");
          lab?.classList.add("bad");
          const errSpan = lab?.querySelector(".err");
          if (errSpan) errSpan.textContent = er.message;
        }
      }
    };
    const showErrors = (errors: BookingError[]) => {
      markInline(errors);
      esumL.innerHTML = errors
        .map(
          (er) => `<li><a href="${anchorFor(er.field)}">${er.message}</a></li>`,
        )
        .join("");
      esum.classList.add("on");
      esum.focus();
    };

    /* sent panel: form stays filled behind it, Edit details restores */
    const formBody = $("#formBody"),
      done = $("#done"),
      waAgain = $("#waAgain") as HTMLAnchorElement,
      doneH = $("#doneH");
    const showSent = (url: string) => {
      formBody.style.display = "none";
      waAgain.href = url;
      done.classList.add("on");
      doneH.focus();
      window.scrollTo({
        top: $("#fm").getBoundingClientRect().top + window.scrollY - 120,
        behavior: "smooth",
      });
    };
    on($("#editBtn"), "click", () => {
      done.classList.remove("on");
      formBody.style.display = "";
      nm.focus();
    });

    on($("#fm"), "submit", (e) => {
      e.preventDefault();
      const values = bookingValuesFromFormData(
        new FormData(e.currentTarget as HTMLFormElement),
      );
      // Honeypot: pretend it worked, send the bot nowhere.
      if (values.website.trim()) {
        showSent("#");
        return;
      }

      const res = validateBooking(values);
      if (!res.ok) {
        showErrors(res.errors);
        return;
      }

      const url = bookingWhatsappUrl(res.values);
      esum.classList.remove("on");
      markInline([]);
      trackEvent("whatsapp_click", { placement: "booking_form" });
      trackEvent("generate_lead", { form_type: "booking_whatsapp" });
      showSent(url);
      // Synchronous open keeps the user gesture (no popup blocker).
      if (window.matchMedia("(pointer: coarse)").matches) {
        window.location.href = url;
      } else if (!window.open(url, "_blank", "noopener,noreferrer")) {
        window.location.href = url;
      }
    });

    // ?doctor=<slug> preselects a doctor (e.g. from Dr. Anish's profile).
    const want = new URLSearchParams(window.location.search).get("doctor");
    const pre =
      want === siteConfig.doctors.anish.slug
        ? siteConfig.doctors.anish.name
        : want === siteConfig.doctors.pallavi.slug
          ? siteConfig.doctors.pallavi.name
          : null;
    const preIn = pre
      ? ($(`input[name="doctor"][value="${pre}"]`) as HTMLInputElement | null)
      : null;
    if (preIn) {
      preIn.checked = true;
      S.doc = pre;
    }
    applyDoc();

    // No-JS round-trip: the API redirected back with ?error= codes already
    // rendered into the summary; mark the fields and move focus.
    if (initialErrors.length) {
      markInline(initialErrors);
      esum.focus();
    }

    return () => {
      offs.forEach((f2) => f2());
      io.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="dp dp-book dp-dpx" ref={root}>
      <section className="bk">
        <div className="w">
          <div className="sh rvg" style={{ margin: "0" }}>
            <div>
              <span className="eyebrow rv">Book a visit</span>
              <h1>
                <span className="ln">
                  <span>Request a</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">time that suits you.</span>
                  </span>
                </span>
              </h1>
            </div>
            <p className="lede rv d1">
              Pick a doctor, a day and a time. Our front desk calls or WhatsApps
              you to confirm, {siteConfig.bookingReplyTime}.
            </p>
          </div>

          <div className="bk-g">
            <form
              className="fm rv"
              id="fm"
              method="post"
              action="/api/book"
              noValidate
            >
              <div id="formBody">
                <div
                  className={["esum", initialErrors.length ? "on" : ""]
                    .join(" ")
                    .trim()}
                  id="esum"
                  role="alert"
                  tabIndex={-1}
                >
                  <b>Please check these before sending:</b>
                  <ul id="esumL">
                    {initialErrors.map((er) => (
                      <li key={er.code}>
                        <a href={anchorFor(er.field)}>{er.message}</a>
                      </li>
                    ))}
                  </ul>
                </div>
                <fieldset className="fs" id="f-who">
                  <legend>
                    <i>1</i>Who would you like to see?
                  </legend>
                  <div className="seg">
                    <label className="opt">
                      <input
                        type="radio"
                        name="doctor"
                        value="Dr. Pallavi Rajhans"
                      />
                      <span>
                        <img loading="lazy" src={PALLAVI} alt="" />
                        Dr. Pallavi<small>Psychiatry</small>
                      </span>
                    </label>
                    <label className="opt">
                      <input
                        type="radio"
                        name="doctor"
                        value="Dr. Anish Kumar"
                      />
                      <span>
                        <img loading="lazy" src={ANISH} alt="" />
                        Dr. Anish<small>Lungs and breathing</small>
                      </span>
                    </label>
                    <label className="opt">
                      <input type="radio" name="doctor" value="Both doctors" />
                      <span>
                        <span className="two">
                          <img loading="lazy" src={PALLAVI} alt="" />
                          <img loading="lazy" src={ANISH} alt="" />
                        </span>
                        Both<small>Mind and lungs</small>
                      </span>
                    </label>
                    <label className="opt">
                      <input
                        type="radio"
                        name="doctor"
                        value="Therapy with a psychologist"
                      />
                      <span>
                        <span className="two">
                          <img
                            loading="lazy"
                            src="/images/team/khushi-dua-square.jpg"
                            alt=""
                          />
                          <img
                            loading="lazy"
                            src="/images/team/avleen-kaur-square.jpg"
                            alt=""
                          />
                        </span>
                        Therapy<small>with a psychologist</small>
                      </span>
                    </label>
                    <label className="opt">
                      <input type="radio" name="doctor" value="Not sure yet" />
                      <span>
                        <span className="q">?</span>Not sure
                        <small>We will help you choose</small>
                      </span>
                    </label>
                  </div>
                  <div className="mode">
                    <label className="opt">
                      <input
                        type="radio"
                        name="mode"
                        value="In person"
                        defaultChecked
                      />
                      <span>
                        In person<small>Doctors Plaza, East of Kailash</small>
                      </span>
                    </label>
                    <label className="opt">
                      <input
                        type="radio"
                        name="mode"
                        value="Online follow-up"
                      />
                      <span>
                        <span>Online follow-up</span>
                        <small>For returning patients</small>
                      </span>
                    </label>
                  </div>
                  <p className="errx" id="errWho"></p>
                </fieldset>

                <fieldset className="fs" id="f-when">
                  <legend>
                    <i>2</i>Pick a day and time
                  </legend>
                  <div id="fixedWhen">
                    <div className="days" id="days"></div>
                    <p className="errx" id="errDay"></p>
                    <div className="slots" id="slots">
                      <p>Pick a day to see times.</p>
                    </div>
                    <p className="errx" id="errTime"></p>
                  </div>
                  <div className="appt" id="appt">
                    <p className="appt-n">
                      Dr. Anish sees patients on appointment basis only. Tell us
                      a preferred day and time and we will confirm.
                    </p>
                    <div className="fld">
                      <label id="lPrefDay">
                        Preferred day
                        <input
                          type="text"
                          name="prefDay"
                          autoComplete="off"
                          maxLength={60}
                          placeholder="For example, next Tuesday"
                        />
                        <span className="err">
                          Please tell us a preferred day.
                        </span>
                      </label>
                      <label id="lPrefTime">
                        Preferred time (optional)
                        <input
                          type="text"
                          name="prefTime"
                          autoComplete="off"
                          maxLength={60}
                          placeholder="For example, after 3 pm"
                        />
                      </label>
                    </div>
                  </div>
                </fieldset>

                <fieldset className="fs" id="f-details">
                  <legend>
                    <i>3</i>Your details
                  </legend>
                  <div className="fld">
                    <label id="lName">
                      Full name
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        placeholder="As on your ID"
                      />
                      <span className="err">Please add your name.</span>
                    </label>
                    <label id="lPhone">
                      Mobile number
                      <span className="phw">
                        <span>+91</span>
                        <input
                          type="tel"
                          name="phone"
                          inputMode="numeric"
                          autoComplete="tel-national"
                          placeholder="98XXX XXXXX"
                          maxLength={12}
                        />
                      </span>
                      <span className="err">
                        Please add a 10-digit mobile number.
                      </span>
                    </label>
                    <label id="lFor">
                      Who is the visit for?
                      <select name="for">
                        <option>Myself</option>
                        <option>{FOR_CHILD}</option>
                        <option>Someone else</option>
                      </select>
                    </label>
                    <label id="lGuard" hidden>
                      Parent or guardian name
                      <input
                        type="text"
                        name="guardian"
                        autoComplete="off"
                        placeholder="Your name"
                      />
                      <span className="err">
                        Please add the parent or guardian&apos;s name.
                      </span>
                    </label>
                    <label id="lBefore">
                      Visited us before?
                      <select name="before">
                        <option>No, first visit</option>
                        <option>Yes, follow-up</option>
                      </select>
                    </label>
                    <label className="full" id="lNote">
                      Anything we should know?{" "}
                      <span className="hint">
                        Optional. A few words is enough. Please do not share
                        detailed medical history here.
                      </span>
                      <textarea
                        name="note"
                        maxLength={200}
                        placeholder="For example: cough for two months, or trouble sleeping"
                      ></textarea>
                    </label>
                  </div>
                  <label className="cons" id="lCons">
                    <input type="checkbox" name="consent" id="cons" />
                    <span id="consT">{CONSENT_TEXT}</span>
                  </label>
                  <p className="errx" id="errCons"></p>
                  <div className="hp" aria-hidden="true">
                    <label>
                      Website
                      <input
                        type="text"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                      />
                    </label>
                  </div>
                </fieldset>
                <div className="sub">
                  <p>
                    This is a request. Your visit is confirmed only when the
                    clinic replies by WhatsApp or phone.
                  </p>
                  <div className="sendcol">
                    <button className="btn b-amber" type="submit" id="send">
                      {WA_ICON}Send on WhatsApp{" "}
                      <span className="ar">{ARR}</span>
                    </button>
                    <span className="wa-note">
                      WhatsApp opens with your details written for you. Press
                      Send in WhatsApp to finish.
                    </span>
                  </div>
                </div>
              </div>
              <div className="done" id="done" role="status" aria-live="polite">
                <div className="tick">
                  <svg
                    width="46"
                    height="46"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#2B2620"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </div>
                <h2 id="doneH" tabIndex={-1}>
                  Your message is ready in <span className="it">WhatsApp</span>
                </h2>
                <p>
                  Press Send in WhatsApp to request your appointment.{" "}
                  {siteConfig.name}&apos;s team will confirm your time by
                  WhatsApp or phone.
                </p>
                <div className="acts">
                  <a
                    className="btn b-amber"
                    id="waAgain"
                    href="#"
                    target="_blank"
                    rel="noopener"
                  >
                    Open WhatsApp again <span className="ar">{ARR}</span>
                  </a>
                  <button type="button" className="qbtn" id="editBtn">
                    Edit details
                  </button>
                </div>
                <p className="nc">
                  No WhatsApp? <a href={TEL}>Call {siteConfig.phone.display}</a>
                </p>
              </div>
            </form>

            <aside className="sd">
              <div className="sm rv d1">
                <small>Your request</small>
                <ul id="sum">
                  <li className="empty">
                    <span>Doctor</span>
                    <b>Not picked</b>
                  </li>
                  <li className="empty">
                    <span>Visit</span>
                    <b>In person</b>
                  </li>
                  <li className="empty">
                    <span>Day</span>
                    <b>Not picked</b>
                  </li>
                  <li className="empty">
                    <span>Time</span>
                    <b>Not picked</b>
                  </li>
                </ul>
              </div>
              <div className="qc rv d2">
                <a href={TEL}>
                  <i>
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
                      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
                    </svg>
                  </i>
                  <span>
                    <b>Rather talk? Call us</b>
                    <span>{siteConfig.phone.display}</span>
                  </span>
                </a>
                <a href={WA} target="_blank" rel="noopener">
                  <i>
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
                      <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" />
                      <path d="M9 10c0 3 2 5 5 5l1-1.5-2-1-1 1c-1-.5-1.5-1-2-2l1-1-1-2z" />
                    </svg>
                  </i>
                  <span>
                    <b>WhatsApp us</b>
                    <span>Same number</span>
                  </span>
                </a>
              </div>
              <div className="nx rv d3">
                <h3>What happens next</h3>
                <ol>
                  <li>We call or WhatsApp you to confirm the time</li>
                  <li>You get the address and what to bring</li>
                  <li>Come 10 minutes early on the day</li>
                </ol>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
