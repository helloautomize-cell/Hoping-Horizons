"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ConfirmChip } from "@/components/ui/ConfirmChip";
import { PsychologistCard } from "@/components/ui/PsychologistCard";
import { ctaHours } from "@/lib/hours";
import type { ImageKey } from "@/lib/images";
import { siteConfig } from "@/lib/site-config";

// Doctors index — ported from hoping-horizons-doctors.html (doctors-src.html).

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

const MX: [React.ReactNode, string, string][] = [
  [
    <>
      Worry, panic or low mood<small>Anxiety, depression, stress</small>
    </>,
    "on",
    "",
  ],
  [
    <>
      A cough that will not go away<small>More than 3 weeks</small>
    </>,
    "",
    "on",
  ],
  [
    <>
      Breathless and anxious together
      <small>Panic, asthma or COPD, or both</small>
    </>,
    "on",
    "on",
  ],
  [
    <>
      Snoring, or tired all day<small>Sleep apnoea or insomnia</small>
    </>,
    "half",
    "on",
  ],
  [
    <>
      Cannot sleep, mind racing<small>Insomnia, worry at night</small>
    </>,
    "on",
    "half",
  ],
  [
    <>
      Want to quit smoking<small>The lungs and the craving</small>
    </>,
    "on",
    "on",
  ],
  [
    <>
      Wheeze, tight chest, inhaler questions
      <small>Asthma, COPD, allergies</small>
    </>,
    "",
    "on",
  ],
  [
    <>
      Worried about a child or teenager<small>Mood, focus, behaviour</small>
    </>,
    "on",
    "",
  ],
];

export function DoctorsPage() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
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
    el.querySelectorAll(".rv,.rvg").forEach((x) => io.observe(x));
    el.querySelectorAll("#mx .mx-r").forEach((r, i) => {
      r.querySelectorAll(".d").forEach((d2, k) => {
        (d2 as HTMLElement).style.transitionDelay = i * 0.08 + k * 0.06 + "s";
      });
    });
    return () => io.disconnect();
  }, []);

  return (
    <div className="dp dp-doctors dp-dpx" ref={root}>
      <section className="dh">
        <div className="w">
          <div className="dh-top rvg">
            <div>
              <span className="eyebrow rv">Our doctors</span>
              <h1>
                <span className="ln">
                  <span>Two specialists.</span>
                </span>
                <span className="ln">
                  <span>
                    One <span className="it">shared plan.</span>
                  </span>
                </span>
              </h1>
            </div>
            <p className="lede rv d1">
              A psychiatrist and a chest physician, both trained at national
              institutes, working side by side in one East of Kailash clinic,
              with two clinical psychologists alongside them. See one, or both
              when your mind and your breathing are tangled together.
            </p>
          </div>
          <div className="sp rv">
            <Link
              href={P_URL}
              aria-label="Dr. Pallavi Rajhans, psychiatrist, full profile"
            >
              <img
                src="/images/doctors/p-port.jpg"
                alt=""
                style={{ objectPosition: "50% 18%" }}
              />
              <span className="tag">
                <i>
                  <svg viewBox="-10 -10 260 220">
                    <use
                      href="#sy-brain"
                      style={{
                        fill: "none",
                        stroke: "currentColor",
                        strokeWidth: "14",
                        strokeLinecap: "round",
                        strokeLinejoin: "round",
                      }}
                    />
                  </svg>
                </i>
                Psychiatry
              </span>
              <div className="pn">
                <small>
                  MBBS, MD (Psychiatry), AIIMS New Delhi · DMC Reg. No. 61236
                </small>
                <h2>
                  Dr. Pallavi <span className="it">Rajhans</span>
                </h2>
                <span className="go">{ARR}</span>
                <div className="more">
                  <div>
                    <ul>
                      <li>Anxiety and panic</li>
                      <li>Depression and bipolar</li>
                      <li>Women’s mental health</li>
                      <li>Child and teen</li>
                      <li>Addiction</li>
                      <li>CBT</li>
                    </ul>
                  </div>
                </div>
              </div>
            </Link>
            <Link
              href={A_URL}
              aria-label="Dr. Anish Kumar, pulmonologist, full profile"
            >
              <img
                src="/images/doctors/a-port.jpg"
                alt=""
                style={{ objectPosition: "50% 22%" }}
              />
              <span className="tag">
                <i>
                  <svg viewBox="-10 -10 260 240">
                    <use
                      href="#sy-lungs"
                      style={
                        {
                          fill: "none",
                          stroke: "currentColor",
                          strokeWidth: "14",
                          strokeLinecap: "round",
                          strokeLinejoin: "round",
                          "--airw": "12",
                        } as React.CSSProperties
                      }
                    />
                  </svg>
                </i>
                Pulmonology
              </span>
              <div className="pn">
                <small>DNB Respiratory Medicine, NITRD Delhi · 11+ years</small>
                <h2>
                  Dr. Anish <span className="it">Kumar</span>
                </h2>
                <span className="go">{ARR}</span>
                <div className="more">
                  <div>
                    <ul>
                      <li>Asthma and COPD</li>
                      <li>Chronic cough</li>
                      <li>Tuberculosis</li>
                      <li>Sleep apnoea</li>
                      <li>Bronchoscopy</li>
                      <li>Quit smoking</li>
                    </ul>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      <section className="sec" id="who">
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Who should I see first?</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Start with what</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">bothers you most.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              A quick guide. If two dots light up, it is common to need both,
              and we can book them together.
            </p>
          </div>
          <div className="mx rv" id="mx">
            <div className="mx-h">
              <span></span>
              <span>
                <img loading="lazy" src={PALLAVI} alt="" />
                Dr. Pallavi
              </span>
              <span>
                <img loading="lazy" src={ANISH} alt="" />
                Dr. Anish
              </span>
            </div>
            {MX.map(([b, p, a], i) => (
              <div className="mx-r" key={i}>
                <b>{b}</b>
                <i className={"d" + (p ? " " + p : "")}></i>
                <i className={"d" + (a ? " " + a : "")}></i>
              </div>
            ))}
            <div className="mx-key">
              <span>
                <i></i>Start here
              </span>
              <span>
                <i className="h"></i>Sometimes involved
              </span>
              <span>
                Not sure? Call {siteConfig.phone.display} and we will book the
                right doctor.
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Side by side</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Training you</span>
                </span>
                <span className="ln">
                  <span>
                    can <span className="it">check.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Both doctors list their degrees, institutes and registration in
              full, so you know exactly who you are seeing. Registration can be
              verified with the Delhi Medical Council.
            </p>
          </div>
          <div className="cmp rv">
            <div className="cmp-r">
              <span></span>
              <div className="who">
                <img loading="lazy" src={PALLAVI} alt="" />
                <span>
                  Dr. Pallavi Rajhans<small>Psychiatrist, Founder</small>
                </span>
              </div>
              <div className="who">
                <img loading="lazy" src={ANISH} alt="" />
                <span>
                  Dr. Anish Kumar<small>Pulmonologist</small>
                </span>
              </div>
            </div>
            <div className="cmp-r">
              <span>Degrees</span>
              <div>
                MBBS, Patna Medical College, Patna University, 2012
                <br />
                MD (Psychiatry), AIIMS New Delhi, 2018
              </div>
              <div>
                MBBS, Patna Medical College and Hospital
                <br />
                DNB Respiratory Medicine, NITRD Delhi
              </div>
            </div>
            <div className="cmp-r">
              <span>Hospital training</span>
              <div>
                Senior Resident, Department of Psychiatry, AIIMS, 2019 to 2022
              </div>
              <div>Senior Resident, NITRD Delhi</div>
            </div>
            <div className="cmp-r">
              <span>Further training</span>
              <div>
                Child and Adolescent Psychiatry (IACAM)
                <br />
                CBT coursework (Beck Institute, Philadelphia)
              </div>
              <div>
                Bronchoscopy and pleuroscopy
                <br />
                ECMO and critical care
              </div>
            </div>
            <div className="cmp-r">
              <span>Experience</span>
              <div>Over 10 years</div>
              <div>Over 11 years</div>
            </div>
            <div className="cmp-r">
              <span>Focus</span>
              <div>Mood and anxiety disorders, women’s mental health</div>
              <div>Asthma, COPD, tuberculosis, bronchoscopy</div>
            </div>
            <div className="cmp-r">
              <span>Registration</span>
              <div>DMC Reg. No. 61236 (registered since 2013)</div>
              <div>Delhi Medical Council no. 61237</div>
            </div>
            <div className="cmp-r">
              <span>Days</span>
              <div>All clinic hours</div>
              <div>On appointment basis only</div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== Our psychologists ===== */}
      <section className="sec" id="psychologists" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="psy-link rv">
            <svg viewBox="0 0 40 64" aria-hidden="true">
              <path pathLength="1" d="M20 64 V8" />
              <circle cx="20" cy="5" r="4" />
            </svg>
            <span>One shared plan</span>
          </div>
          <div className="sh">
            <div className="rvg">
              <span className="eyebrow rv">Our psychologists</span>
              <h2 className="h2" style={{ marginTop: "16px" }}>
                <span className="ln">
                  <span>Therapy,</span>
                </span>
                <span className="ln">
                  <span>
                    <span className="it">alongside your doctor.</span>
                  </span>
                </span>
              </h2>
            </div>
            <p className="lede rv d1">
              Our clinical psychologists work with Dr. Pallavi under one roof.
              If therapy is part of your plan, you see a psychologist here, and
              your psychiatrist and therapist share one plan, with your consent.
            </p>
          </div>
          <div className="psy-g">
            <PsychologistCard
              className="rv d0"
              name={siteConfig.psychologists.khushi.name}
              title={siteConfig.psychologists.khushi.title}
              languages={siteConfig.psychologists.khushi.languages}
              cardLine={siteConfig.psychologists.khushi.cardLine}
              focus={siteConfig.psychologists.khushi.focus}
              approach={siteConfig.psychologists.khushi.approach}
              image={siteConfig.psychologists.khushi.images.card as ImageKey}
              profile={siteConfig.psychologists.khushi.profile}
              credential={siteConfig.psychologists.khushi.credentialLine}
              meta={
                <div className="psy-reg">
                  <span>RCI-registered clinical psychologist</span>
                  <span>Online sessions where suitable</span>
                </div>
              }
            />
            <PsychologistCard
              className="rv d1"
              name={siteConfig.psychologists.avleen.name}
              title={siteConfig.psychologists.avleen.title}
              languages={siteConfig.psychologists.avleen.languages}
              cardLine={siteConfig.psychologists.avleen.cardLine}
              focus={siteConfig.psychologists.avleen.focus}
              approach={siteConfig.psychologists.avleen.approach}
              image={siteConfig.psychologists.avleen.images.card as ImageKey}
              profile={siteConfig.psychologists.avleen.profile}
              meta={
                <div className="psy-reg">
                  <span>
                    Registration <ConfirmChip />
                  </span>
                  <span>
                    Qualification <ConfirmChip />
                  </span>
                  <span>Online sessions where suitable</span>
                </div>
              }
            />
          </div>
          <p className="psy-note rv">
            Sessions run 45 to 50 minutes. Photos are AI-enhanced versions of
            photos they supplied
          </p>
        </div>
      </section>

      {/* ===== When you see both ===== */}
      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w tw">
          <div className="tw-img rv">
            <img
              loading="lazy"
              src="/images/team/t-talk.jpg"
              alt="Dr. Pallavi Rajhans and Dr. Anish Kumar planning care together"
            />
          </div>
          <div className="rvg">
            <span className="eyebrow rv">When you see both</span>
            <h2 className="h2" style={{ marginTop: "16px" }}>
              <span className="ln">
                <span>Nobody has to</span>
              </span>
              <span className="ln">
                <span>
                  <span className="it">start over.</span>
                </span>
              </span>
            </h2>
            <ol className="rv d1">
              <li>
                <b>One file, with your consent</b>
                <p>
                  Your history and reports are shared between the two doctors
                  only if you agree.
                </p>
              </li>
              <li>
                <b>Visits that fit together</b>
                <p>Where possible, both visits are booked on the same day.</p>
              </li>
              <li>
                <b>One plan you understand</b>
                <p>
                  Lungs and mind treated as one story, so medicines and advice
                  never pull in different directions.
                </p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section className="sec" id="faq" style={{ paddingTop: "0" }}>
        <div className="w fq">
          <h2 className="h2 rv">
            Common <span className="it">questions</span>
          </h2>
          <div className="rv d1">
            <details open>
              <summary>
                Do I need a referral to see either doctor?<i></i>
              </summary>
              <p>
                No. You can book either doctor directly by phone, WhatsApp or
                online.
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
                Will my lung doctor know about my mental health?<i></i>
              </summary>
              <p>
                Only if you agree. Mental health records are confidential under
                the Mental Healthcare Act, 2017, and are shared between the two
                doctors only with your consent.
              </p>
            </details>
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: "0" }}>
        <div className="w">
          <div className="cta rv">
            <h2>
              Not sure who to see? <span className="it">Ask us.</span>
            </h2>
            <div>
              <p>
                Call or WhatsApp and tell us what is going on. We will book the
                right doctor, or both. {ctaHours()}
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
