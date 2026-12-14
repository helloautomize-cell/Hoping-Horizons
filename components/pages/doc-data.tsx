import Link from "next/link";
import Image from "next/image";
import { Fragment } from "react";
import { Icon } from "@/components/brand/Icon";
import { IMAGES } from "@/lib/images";
import type { DocData } from "./DocPage";

// Content for the shared DocPage template — from gendoc.py's data
// (doc-pallavi-src.html / doc-anish-src.html), links mapped to real routes.
// Dr. Pallavi's profile content approved by the clinic, Nov 2026.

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

// All 28 publications and presentations from her CV, grouped as in the
// content file. The first two groups show by default; the rest sit behind
// the "Show all publications" disclosure.
type Pub = { t: string; d: string; doi?: string };
const PUB_GROUPS: { h: string; items: Pub[] }[] = [
  {
    h: "Award paper (Balint Award, IASP 2023)",
    items: [
      {
        t: "A Battle in the Shadows: The Transformative Power of Empathy and a Student’s Journey of Rediscovery",
        d: "Rajhans P. Indian Journal of Social Psychiatry 40(1): 11 to 15, Jan to Mar 2024.",
        doi: "10.4103/ijsp.ijsp_335_23",
      },
    ],
  },
  {
    h: "Research papers",
    items: [
      {
        t: "Psychiatric Morbidity and Behavioral Problems in Children and Adolescents with Bronchial Asthma",
        d: "Rajhans P, Sagar R, Patra B, Bhargava R, Kabra S. Indian Journal of Pediatrics, 2021; 88(10): 968 to 973.",
        doi: "10.1007/s12098-021-03661-4",
      },
      {
        t: "Interpersonal Psychotherapy for Patients with Mental Disorders",
        d: "Rajhans P, Hans G, Kumar V, Chadda RK. Indian Journal of Psychiatry, 2020; 62(Suppl 2): S201 to S212.",
        doi: "10.4103/psychiatry.IndianJPsychiatry_771_19",
      },
      {
        t: "COVID-19 Pandemic and the Mental Health of Health Care Workers: Awareness to Action",
        d: "Rajhans P, Deb K, Chadda R. Annals of the National Academy of Medical Sciences (India), 2020; 56(03): 171 to 176.",
        doi: "10.1055/s-0040-1715285",
      },
      {
        t: "Social and psychological consequences of “Quarantine”: A systematic review and application to India",
        d: "Sharan P, Rajhans P. Indian Journal of Social Psychiatry, 2020; 36(5): 112.",
        doi: "10.4103/ijsp.ijsp_241_20",
      },
      {
        t: "Mobile methadone dispensing in Delhi, India: implementation research",
        d: "Rao R, Yadav D, Bhad R, Rajhans P. Bulletin of the World Health Organization, 2021; 99(6): 422 to 428.",
        doi: "10.2471/blt.20.251983",
      },
      {
        t: "Learnings from Ancient India: Relevance to Contemporary Psychiatry",
        d: "Chadda RK, Rajhans P. World Social Psychiatry, 2021; 3(3): 150.",
      },
      {
        t: "A study of pathological gambling and its correlates among patients seeking treatment for substance use disorders in North India",
        d: "Sarkar S, Singh Balhara Y, Parmar A, Rajhans P. Journal of Substance Use, 2017; 23(2): 193 to 198.",
        doi: "10.1080/14659891.2017.1378742",
      },
      {
        t: "Qualitative study to explore the perspectives and mental health experiences of first episode psychosis patients and their caregivers in North India",
        d: "Sood M, Chadda RK, Chawla N, Shukla T, Patil V, Ratra D, Rajhans P, Padmavati R, Thara R, Raghavan V, Mohan M, Iyer S, Shah J, Madan J, Birchwood M, Meyer C, Lilford R, Furtado V, Currie G, Singh SP. Asian Journal of Psychiatry, 2024; 99: 104121.",
      },
      {
        t: "Prevalence of substance use and substance use disorder in medically ill patients: A cross-sectional, hospital-based study from India",
        d: "Rao R, Chadda R, Kathiresan P, Gupta R, Bhad R, Mishra AK, Deb KS, Rajhans P, Ganesh R. National Medical Journal of India, 2022.",
      },
    ],
  },
  {
    h: "Book chapters",
    items: [
      {
        t: "Treatment of depression",
        d: "Chadda RK, Rajhans P. In: Sagar R, Sarkar S (eds). Drug Therapy for Psychiatric Disorders, 1st ed., pp. 25 to 42. Jaypee Brothers Medical Publishers, Delhi, 2020.",
      },
      {
        t: "Assessment and Management of Unexplained Medical Symptoms",
        d: "Rajhans P, Sood M. In: Chadda R, Sood M, Sarkar S (eds). Handbook of Consultation Liaison Psychiatry, 1st ed., pp. 71 to 79. Department of Psychiatry, AIIMS, New Delhi, 2020.",
      },
      {
        t: "How to present a diagnostic formulation and management plan?",
        d: "Deep R, Rajhans P. In: Chadda RK, Sharan P, Sood M, Deep R (eds). Clinical Methods in Psychiatry, 1st ed., pp. 357 to 370. Department of Psychiatry, AIIMS, New Delhi, 2024.",
      },
      {
        t: "Basics of Clinical Psychopharmacology",
        d: "Chadda RK, Rajhans P. In: Chadda RK, Sharan P, Sood M, Deep R (eds). Clinical Methods in Psychiatry, 1st ed., pp. 371 to 396. Department of Psychiatry, AIIMS, New Delhi, 2024.",
      },
      {
        t: "Theories of Suicide",
        d: "In: Suicide: An Indian Perspective.",
      },
    ],
  },
  {
    h: "Case report",
    items: [
      {
        t: "Clozapine Induced Hypertension and its Association with Autonomic Dysfunction",
        d: "Deepak MB, Deeksha K, Pallavi R, Hemant C, Nidhisha B, Raman D. Psychopharmacology Bulletin, 2021; 51(4): 122 to 127.",
      },
    ],
  },
  {
    h: "Letter to the editor",
    items: [
      {
        t: "Lithium-induced polyuria and amiloride: Key issues and considerations",
        d: "Pattanayak RD, Rajhans P, Shakya P, Gautam N, Khandelwal SK. Indian Journal of Psychiatry, 2017; 59(3): 391 to 392.",
        doi: "10.4103/psychiatry.IndianJPsychiatry_168_17",
      },
    ],
  },
  {
    h: "Book review",
    items: [
      {
        t: "Demons: Our changing attitudes to alcohol, tobacco and drugs",
        d: "Rajhans P, Rao R. National Medical Journal of India, 2017; 30: 174 to 175.",
      },
    ],
  },
  {
    h: "Poster presentations, international",
    items: [
      {
        t: "Physical co-morbidities and birth complications in children and adolescents with psychiatric disorder",
        d: "Patra BN, Rajhans P, Bhargava R, Sagar R. International Association for Child and Adolescent Psychiatry and Allied Professions (IACAPAP), 2018, p. 111.",
      },
      {
        t: "Substance Use in Externalizing Disorders in Adolescence (symposium)",
        d: "Sagar R, Patra BN, Chatterjee B, Rajhans P. International Society of Addiction Medicine, 2019, p. 89.",
      },
      {
        t: "Advance directives in mental healthcare",
        d: "Gyawali S, Mohan S, Ganesh R, Rajhans P, Deb KS. 19th WPA World Congress of Psychiatry, 2019.",
      },
      {
        t: "Continuous circular course in bipolar disorder: A perpetual “roller coaster”",
        d: "Rajhans P, Brar MK, Deep R. 23rd Annual Conference of the International Society for Bipolar Disorders, 2021.",
      },
    ],
  },
  {
    h: "Poster presentations, national",
    items: [
      {
        t: "Substance Use Disorders in Incarcerated Population: Issues and Approach",
        d: "Rajhans P, Patil V, Rao R. Indian Journal of Psychiatry 2017; 59, Suppl S2.",
      },
      {
        t: "Ultra Rapid Cycling Bipolar Disorder and its Management",
        d: "Rajhans P, Narasimhamurthy NK, Pattanayak R. Indian Journal of Psychiatry 2017; 59, Suppl S2.",
      },
      {
        t: "Successful Management of Lithium Induced Polyuria",
        d: "Rajhans P, Shakya P, Gautam N, Pattanayak R. Indian Journal of Psychiatry 2017; 59, Suppl S2.",
      },
      {
        t: "Problem gambling among patients seeking treatment for opioid dependence: A cross-sectional observational study",
        d: "Parmar A, Rajhans P, Sarkar S, Balhara YPS. 1st National Conference on Addiction Psychiatry, 2017.",
      },
    ],
  },
  {
    h: "Symposium",
    items: [
      {
        t: "Impact of COVID-19 on the mental health of children and adolescents",
        d: "Sagar R, Rajhans P, Patra BN. Indian Journal of Psychiatry 64(Suppl 3): S635 to S636, March 2022.",
        doi: "10.4103/0019-5545.341858",
      },
    ],
  },
  {
    h: "Panel discussion",
    items: [
      {
        t: "Medical Psychotherapy: Combined Psychotherapy and Pharmacotherapy",
        d: "IPS AIIMS National CME, 2023.",
      },
    ],
  },
];
const PUB_COUNT = PUB_GROUPS.reduce((n, g) => n + g.items.length, 0);
const pubItem = (p: Pub, i: number) => (
  <li key={i}>
    <span className="pt">{p.t}.</span> {p.d}{" "}
    {p.doi ? (
      <a
        className="doi"
        href={`https://doi.org/${p.doi}`}
        target="_blank"
        rel="noopener noreferrer"
      >
        doi:{p.doi}
      </a>
    ) : null}
  </li>
);

export const PALLAVI: DocData = {
  full: "Dr. Pallavi Rajhans",
  follow: true,
  first: "Dr. Pallavi",
  last: "Rajhans",
  short: "Dr. Pallavi",
  eyebrow: "Psychiatrist · Founder",
  roleDeg: "MBBS, MD (Psychiatry), AIIMS New Delhi · DMC Reg. No. 61236",
  roleTitle: "Founder and Consultant Psychiatrist, Hoping Horizons",
  bio: (
    <>
      Dr. Pallavi Rajhans is a consultant psychiatrist and the founder of Hoping
      Horizons Clinic in East of Kailash, New Delhi, with more than a decade of
      experience in clinical and academic psychiatry. She completed her MD in
      Psychiatry at the All India Institute of Medical Sciences (AIIMS), New
      Delhi, where she went on to serve as a Senior Resident in the Department
      of Psychiatry.
    </>
  ),
  pronoun: "her",
  sym: "sy-brain",
  symvb: "-10 -10 260 220",
  heroImg: "/images/doctors/p-port.jpg",
  heroPos: "50% 12%",
  avatar: "/images/clinic/dr-pallavi-headshot-square.jpg",
  otherAvatar: "/images/doctors/avatar-anish.jpg",
  otherHref: "/doctors/dr-anish-kumar/",
  regTitle: "Delhi Medical Council",
  regNumber: "61236",
  schedule: "clinic",
  credentials: (
    <>
      <div className="qr-c rv d0">
        <small>Degree · 2012</small>
        <b>MBBS</b>
        <span>Patna Medical College, Patna University</span>
      </div>
      <div className="qr-c rv d1">
        <small>Degree · 2018</small>
        <b>MD (Psychiatry)</b>
        <span>All India Institute of Medical Sciences (AIIMS), New Delhi</span>
      </div>
      <div className="qr-c rv d2">
        <small>Registration · since 2013</small>
        <b>DMC Reg. No. 61236</b>
        <span>
          Delhi Medical Council. Registration can be verified with the council.
        </span>
      </div>
    </>
  ),
  email: {
    href: "mailto:pallavirajhans525@gmail.com",
    label: "Email Dr. Pallavi",
  },
  facts: (
    <>
      <div>
        <small>Experience</small>
        <b>
          10+ <span className="it">years</span>
        </b>
      </div>
      <div>
        <small>Trained at</small>
        <b>AIIMS, New Delhi</b>
      </div>
      <div>
        <small>Sees</small>
        <b>All ages</b>
      </div>
      <div>
        <small>Languages</small>
        <b>English, Hindi</b>
      </div>
      <div>
        <small>Registration</small>
        <b>DMC 61236</b>
      </div>
    </>
  ),
  quote: (
    <>
      Good psychiatric care <span className="hl">begins with listening,</span>{" "}
      and with understanding the person beyond their symptoms.
    </>
  ),
  trh1: "Trained where India",
  trh2: "trains its psychiatrists.",
  trlede:
    "Her work spans tertiary hospital care, academic psychiatry, research, student mental health and community mental healthcare. She has worked with people of different ages and in very different clinical settings, from a national teaching hospital to a university campus and community NGOs.",
  trimg: "/images/doctors/p-read.jpg",
  timeline: (
    <>
      <li>
        <div className="c">
          <small>2006 to 2011</small>
          <b>MBBS</b>
          <p>Patna Medical College and Hospital, Patna</p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2014</small>
          <b>Junior Resident, Psychiatry</b>
          <p>
            Department of Psychiatry and the National Drug Dependence Treatment
            Centre (NDDTC), AIIMS, New Delhi
          </p>
          <p>Her first post in psychiatry, including addiction care.</p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2015 to 2018</small>
          <b>MD Psychiatry</b>
          <p>All India Institute of Medical Sciences (AIIMS), New Delhi</p>
          <p>
            Topped her batch. Thesis on mental health in children and teenagers
            with asthma.
          </p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2018 to 2019</small>
          <b>Research Officer</b>
          <p>Department of Psychiatry, AIIMS, New Delhi</p>
          <p>
            NIHR (UK) Global Health Research Group on Psychosis Outcomes: care
            for first episode psychosis.
          </p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2019 to 2022</small>
          <b>Senior Resident</b>
          <p>Department of Psychiatry, AIIMS, New Delhi</p>
          <p>
            Outpatient, inpatient, emergency and liaison psychiatry, the Child
            and Adolescent Guidance Clinic and the Bipolar Clinic.
            Teleconsultations during COVID.
          </p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2022 to 2024</small>
          <b>Visiting Specialist, Psychiatry</b>
          <p>Indian Institute of Technology (IIT) Delhi Hospital</p>
          <p>
            Psychiatric care and counselling support for students, including
            academic stress.
          </p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>Since 2022</small>
          <b>Senior Visiting Consultant</b>
          <p>SAMA Hospital, Siri Fort Road, New Delhi</p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2023 to 2025</small>
          <b>Consultant Psychiatrist</b>
          <p>Apollo Clinic, East of Kailash, New Delhi</p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2025 to 2026</small>
          <b>Visiting Consultant</b>
          <p>Tamana NGO, Vasant Vihar, New Delhi</p>
          <p>Community mental health.</p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2025 to 2026</small>
          <b>Task based Consultant</b>
          <p>Aga Khan Foundation, Delhi</p>
          <p>
            Consulting and training work, including training sessions for
            community workers.
          </p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>2022</small>
          <b>Founded Hoping Horizons Clinic</b>
          <p>East of Kailash, New Delhi</p>
          <p>One clinic for the mind and the lungs.</p>
        </div>
      </li>
    </>
  ),
  exh1: "Where she",
  exh2: "helps most.",
  exlede:
    "Her four main areas, from her own profile. Each links to a page that explains it in plain words.",
  exBento: true,
  expertise: (
    <>
      <div className="exc rv d0">
        <span className="n">01</span>
        <h3>Everyday psychiatry, done thoroughly.</h3>
        <p>
          Anxiety disorders, depression, OCD, bipolar disorder, psychosis
          including schizophrenia, and alcohol and cannabis use.
        </p>
        <div className="lnx">
          <Link href="/psychiatry/anxiety/">Anxiety</Link>
          <Link href="/psychiatry/depression/">Depression</Link>
          <Link href="/psychiatry/ocd/">OCD</Link>
          <Link href="/psychiatry/bipolar-disorder/">Bipolar disorder</Link>
          <Link href="/psychiatry/psychosis/">Psychosis</Link>
          <Link href="/psychiatry/addiction/">Addiction</Link>
        </div>
      </div>
      <Link className="rv d1 big" href="/psychiatry/adhd/">
        <span className="n">02</span>
        <span className="go">{ARR}</span>
        <h3>ADHD</h3>
        <p>
          Assessment and treatment of ADHD. She helped prepare a national RBSK
          training module on ADHD management at AIIMS.
        </p>
      </Link>
      <Link className="rv d2 big" href="/psychiatry/womens-mental-health/">
        <span className="n">03</span>
        <span className="go">{ARR}</span>
        <h3>Women’s mental health</h3>
        <p>
          Premenstrual dysphoric disorder (PMDD), mental health around
          menopause, and perinatal care: postpartum depression, anxiety and OCD
          in pregnancy and after birth, and postpartum psychosis. Trained in
          perinatal mental health at NIMHANS.
        </p>
      </Link>
      <Link className="rv d3" href="/psychiatry/therapy-and-counselling/">
        <span className="n">04</span>
        <span className="go">{ARR}</span>
        <h3>Therapy with medicine</h3>
        <p>
          She integrates medicine management with psychotherapy, including CBT
          and interpersonal therapy.
        </p>
      </Link>
    </>
  ),
  also: [
    ["Sleep problems", "/psychiatry/insomnia/"],
    ["Stress and burnout", "/psychiatry/stress-and-burnout/"],
    ["Child and teen mental health", "/psychiatry/child-and-adolescent/"],
    ["Trauma and grief", "/psychiatry/trauma-and-ptsd/"],
    ["Medicine review", "/psychiatry/medication-review/"],
  ],
  vislede:
    "First visits take 30 to 40 minutes. Nothing is rushed, and you do not need to know what to call it.",
  visit: (
    <>
      <div>
        <b>You talk, she listens</b>
        <p>
          What you feel, when it started and how it affects your days. Bring
          someone along if you like.
        </p>
        <em>30 to 40 minutes</em>
      </div>
      <div>
        <b>A clear explanation</b>
        <p>
          What is likely going on, in plain words, and whether any tests would
          help.
        </p>
        <em>Same visit</em>
      </div>
      <div>
        <b>A plan you agree to</b>
        <p>
          Therapy, medicine, both, or simple skills first, with side effects and
          timelines explained.
        </p>
        <em>Follow-ups 15 to 20 min</em>
      </div>
    </>
  ),
  rglede:
    "Her work reaches past the consulting room, into teaching, research and community mental health.",
  recognition: (
    <>
      <div>
        <small>Award</small>
        <ul>
          <li>
            Balint Award
            <span>Indian Association for Social Psychiatry (IASP), 2023</span>
          </li>
          <li>Bharat Gaurav Puraskar</li>
          <li>
            &quot;A Battle in the Shadows: The Transformative Power of Empathy
            and a Student’s Journey of Rediscovery&quot;
            <span>
              Indian Journal of Social Psychiatry, 2024, on empathy and the
              therapeutic relationship
            </span>
          </li>
        </ul>
      </div>
      <div>
        <small>Academic</small>
        <ul>
          <li>
            Topped her MD batch<span>AIIMS, New Delhi</span>
          </li>
        </ul>
      </div>
      <div>
        <small>Research and writing</small>
        <ul>
          <li>
            Papers in national and international journals
            <span>As author and co-author</span>
          </li>
          <li>
            Chapters in psychiatry textbooks
            <span>See the publications list below</span>
          </li>
        </ul>
      </div>
      <div>
        <small>Memberships</small>
        <ul>
          <li>Indian Psychiatric Society</li>
          <li>Indian Association for Social Psychiatry</li>
        </ul>
      </div>
      <div className="rgph">
        <figure className="im">
          <Image
            src={IMAGES.drPallaviTeaching.src}
            alt={IMAGES.drPallaviTeaching.alt}
            width={IMAGES.drPallaviTeaching.width}
            height={IMAGES.drPallaviTeaching.height}
            sizes="(max-width: 760px) 90vw, (max-width: 1100px) 45vw, 30vw"
            style={{ objectPosition: IMAGES.drPallaviTeaching.objectPosition }}
          />
        </figure>
        <div className="in">
          <small>Community</small>
          <ul>
            <li>
              Tamana NGO<span>Community mental health</span>
            </li>
            <li>
              Aga Khan Foundation<span>Training for community workers</span>
            </li>
          </ul>
        </div>
      </div>
    </>
  ),
  hoursnote:
    "Clinic hours, India Standard Time. Times may change on holidays, so please call to confirm.",
  tgh: (
    <>
      Breathless and anxious? <span className="it">See both doctors.</span>
    </>
  ),
  tgp: "Dr. Pallavi works alongside Dr. Anish Kumar, chest physician, in the same clinic. When the lungs and the mind are both involved, one shared plan, with your consent.",
  tgbtn: "Meet Dr. Anish",
  faq: (
    <>
      <details open>
        <summary>
          Is Dr. Pallavi a psychiatrist or a psychologist?<i></i>
        </summary>
        <p>
          A psychiatrist: a medical doctor who can diagnose, prescribe and offer
          therapy. She has also pursued additional professional coursework in
          CBT through the Beck Institute, Philadelphia, so talking therapy and
          medicine are available with one doctor.
        </p>
      </details>
      <details>
        <summary>
          Does she see children and teenagers?<i></i>
        </summary>
        <p>
          Yes. She worked for a year in the Child and Adolescent Guidance Clinic
          at AIIMS and holds a certificate in child and adolescent psychiatry
          (IACAM). She sees people of all ages, from children to older adults,
          and parents are involved in a child&apos;s care.
        </p>
      </details>
      <details>
        <summary>
          Can she help during pregnancy or after birth?<i></i>
        </summary>
        <p>
          Yes. Women&apos;s and perinatal mental health is one of her main
          areas, and she trained in perinatal mental health at NIMHANS. She can
          advise on medicines during pregnancy and breastfeeding, and works with
          your obstetrician with your consent.
        </p>
      </details>
      <details>
        <summary>
          Will I see a psychologist too?<i></i>
        </summary>
        <p>
          If therapy with a clinical psychologist would help, the clinic&apos;s
          psychologists work alongside her, under one shared plan.
        </p>
      </details>
      <details>
        <summary>
          Can I see her online?<i></i>
        </summary>
        <p>
          Follow-ups often work well by video. A first visit in person is
          preferred when possible.
        </p>
      </details>
      <details>
        <summary>
          Will what I say stay private?<i></i>
        </summary>
        <p>
          Yes. Consultations are confidential under the Mental Healthcare Act,
          2017. The only exception is a serious risk of harm, as the law
          requires.
        </p>
      </details>
    </>
  ),
  urgent: [
    "Thoughts of harming yourself or ending your life",
    "Someone is at risk of harming others, or is very confused or unsafe",
  ],
  ctah: (
    <>
      Talking is the <span className="it">first step.</span>
    </>
  ),
  navLinks: [
    { href: "#approach", label: "Approach" },
    { href: "#words", label: "In her words" },
    { href: "#training", label: "Training" },
    { href: "#treats", label: "What she treats" },
    { href: "#visit", label: "Your visit" },
    { href: "#recognition", label: "Recognition" },
    { href: "#publications", label: "Publications" },
    { href: "#hours", label: "Hours" },
    { href: "#faq", label: "Questions" },
  ],
  howWorks: (
    <section className="sec hw" id="approach" style={{ paddingTop: "80px" }}>
      <div className="w">
        <div className="hw-g">
          <div className="rvg">
            <span className="eyebrow rv">How she works</span>
            <h2 className="h2" style={{ marginTop: "16px" }}>
              <span className="ln">
                <span>Care that starts</span>
              </span>
              <span className="ln">
                <span>
                  with <span className="it">listening.</span>
                </span>
              </span>
            </h2>
            <div className="hw-t">
              <p className="rv d1">
                Dr. Pallavi believes good psychiatric care begins with
                listening: understanding the person beyond their symptoms, and
                building a treatment plan that respects their needs,
                circumstances and preferences.
              </p>
              <p className="rv d2">
                Her approach combines evidence-based psychiatric treatment with
                psychological therapy, because mental health concerns are
                usually shaped by biological, psychological and social factors
                together. Medicine, therapy, or both: the choice is made with
                you, and explained in plain words.
              </p>
              <p className="rv d3">
                For her, mental healthcare is not only about managing symptoms.
                It is about helping people function better, feel steadier and
                move towards a fuller life.
              </p>
            </div>
          </div>
          <figure className="hw-ph rv d1">
            <div className="im">
              <Image
                src={IMAGES.drPallaviInSession.src}
                alt={IMAGES.drPallaviInSession.alt}
                width={IMAGES.drPallaviInSession.width}
                height={IMAGES.drPallaviInSession.height}
                sizes="(max-width: 1100px) 90vw, 40vw"
                style={{
                  objectPosition: IMAGES.drPallaviInSession.objectPosition,
                }}
              />
            </div>
            <figcaption>
              Dr. Pallavi listening during a consultation.
            </figcaption>
          </figure>
        </div>
        <div className="hw-pts">
          <div className="hw-pt rv d0">
            <Icon name="I-TALK" size={46} className="hwic" />
            <b>Listening first.</b>
            <p>Your story, in your words, before any label.</p>
          </div>
          <div className="hw-pt rv d1">
            <Icon name="I-MED" size={46} className="hwic" />
            <b>Medicine and therapy, together.</b>
            <p>
              She has pursued additional professional coursework in Cognitive
              Behavioural Therapy (CBT) through the Beck Institute,
              Philadelphia, and brings it together with medicine when medicine
              is needed.
            </p>
          </div>
          <div className="hw-pt rv d2">
            <Icon name="I-ASSESS" size={46} className="hwic" />
            <b>Decisions you share.</b>
            <p>
              You understand what is going on and take part in every choice
              about your treatment.
            </p>
          </div>
        </div>
      </div>
    </section>
  ),
  trainingAside: (
    <div className="pf-edu">
      <span className="eyebrow rv">Education</span>
      <ol className="edu-tl" aria-label="Education">
        <li className="edu-n rv">
          <span className="edu-dot" aria-hidden="true" />
          <div className="edu-c">
            <small>2006 to 2011</small>
            <b>MBBS</b>
            <span>Patna Medical College and Hospital, Patna</span>
          </div>
        </li>
        <li className="edu-n rv d1">
          <span className="edu-dot" aria-hidden="true" />
          <div className="edu-c">
            <small>2011 to 2012</small>
            <b>Internship</b>
          </div>
        </li>
        <li className="edu-n edu-hero rv d2">
          <span className="edu-dot" aria-hidden="true" />
          <div className="edu-c">
            <small>Jul 2015 to Jun 2018</small>
            <b>MD Psychiatry</b>
            <strong className="edu-inst">AIIMS, New Delhi</strong>
            <span>All India Institute of Medical Sciences</span>
            <em className="edu-badge">Batch topper</em>
          </div>
        </li>
      </ol>
    </div>
  ),
  postTraining: (
    <section className="sec" style={{ paddingTop: "10px" }}>
      <div className="w">
        <div className="cre">
          <div className="rv">
            <span className="eyebrow">Clinical experience</span>
            <ul>
              <li>
                Outpatient, inpatient, consultation liaison and emergency
                psychiatry at AIIMS and NDDTC
              </li>
              <li>
                Teleconsultation services at AIIMS, JPNATC (the AIIMS trauma
                centre) and a community drug treatment clinic during COVID
              </li>
              <li>
                <b>Child and Adolescent Guidance Clinic, AIIMS:</b> one year of
                outpatient and inpatient care
              </li>
              <li>
                <b>Bipolar Clinic, AIIMS:</b> contributing Senior Resident
              </li>
              <li>Student mental health at IIT Delhi Hospital</li>
            </ul>
          </div>
          <div className="rv d1">
            <span className="eyebrow">Research</span>
            <ul>
              <li>
                <b>MD thesis:</b> bronchial asthma in children and adolescents:
                psychiatric morbidity, behavioural problems and cognitive
                functioning. Published in the Indian Journal of Pediatrics,
                2021, with R Sagar, BN Patra, R Bhargava and SK Kabra.
              </li>
              <li>
                <b>Key project:</b> NIHR (UK) Global Health Research Group on
                Psychosis Outcomes: protocol based assessment and management of
                first episode psychosis, AIIMS centre (Research Officer, 2018 to
                2019).
              </li>
              <li>
                <b>National module:</b> helped prepare and present the RBSK
                (Rashtriya Bal Swasthya Karyakram) module on ADHD management for
                peripheral, secondary and tertiary centres, at the expert
                committee meeting, under Dr Rajesh Sagar.
              </li>
              <li>
                <b>Co-investigator:</b> site co-investigator (AIIMS),
                &quot;Correlates of the suicide crisis syndrome in major
                depression: a multicentric exploratory study&quot;, Indian
                Psychiatric Society, 2021.
              </li>
            </ul>
          </div>
        </div>
        <div className="ichp rv">
          <span>Areas of interest</span>
          <i>Women’s mental health and perinatal psychiatry</i>
          <i>Common mental disorders (depression, anxiety disorders, OCD)</i>
          <i>Severe mental disorders (bipolar disorder, psychosis)</i>
          <i>Psychotherapy</i>
        </div>
        <div className="ft rv">
          <span className="eyebrow">Further training</span>
          <div className="ft-g">
            <div className="ft-c">
              <b>Perinatal Mental Health</b>
              <span>Certificate course, NIMHANS, Bengaluru</span>
              <small>2025</small>
            </div>
            <div className="ft-c">
              <b>Child and Adolescent Psychiatry</b>
              <span>Certificate course, IACAM</span>
              <small>2024</small>
            </div>
            <div className="ft-c">
              <b>Cognitive Behaviour Therapy</b>
              <span>
                Professional coursework: CBT for Anxiety and Depression, Beck
                Institute, Philadelphia
              </span>
              <small>2024</small>
            </div>
            <div className="ft-c">
              <b>ICD-11 diagnostic requirements</b>
              <span>
                Mental, behavioural and neurodevelopmental disorders,
                comprehensive course
              </span>
              <small>2024</small>
            </div>
            <div className="ft-c">
              <b>Leading for Innovation in Healthcare</b>
              <span>Warwick Business School</span>
              <small>Online</small>
            </div>
          </div>
        </div>
      </div>
    </section>
  ),
  publications: (
    <section className="sec" id="publications" style={{ paddingTop: "10px" }}>
      <div className="w">
        <div className="sh">
          <div className="rvg">
            <span className="eyebrow rv">Research</span>
            <h2 className="h2" style={{ marginTop: "16px" }}>
              <span className="ln">
                <span>Published</span>
              </span>
              <span className="ln">
                <span>
                  <span className="it">research.</span>
                </span>
              </span>
            </h2>
          </div>
          <p className="lede rv d1">
            The award paper and her research papers first; the full list from
            her CV sits behind the button. For referring doctors, and for anyone
            who likes to read the source.
          </p>
        </div>
        <p className="pub-n rv">{PUB_COUNT} publications and presentations</p>
        <div className="pub">
          <h3>{PUB_GROUPS[0].h}</h3>
          <ol>{PUB_GROUPS[0].items.map(pubItem)}</ol>
          <h3>{PUB_GROUPS[1].h}</h3>
          <ol>{PUB_GROUPS[1].items.map(pubItem)}</ol>
          <div id="pubMore" hidden>
            {PUB_GROUPS.slice(2).map((g) => (
              <Fragment key={g.h}>
                <h3>{g.h}</h3>
                <ol>{g.items.map(pubItem)}</ol>
              </Fragment>
            ))}
          </div>
          <button
            type="button"
            className="btn b-line pub-btn"
            id="pubBtn"
            aria-expanded="false"
            aria-controls="pubMore"
          >
            Show all publications
          </button>
        </div>
      </div>
    </section>
  ),
  photoStrip: (
    <section className="sec" style={{ paddingTop: "0" }}>
      <div className="w">
        <div className="pstrip">
          <figure className="rv">
            <div className="im">
              <Image
                src={IMAGES.consultationRoom.src}
                alt={IMAGES.consultationRoom.alt}
                width={IMAGES.consultationRoom.width}
                height={IMAGES.consultationRoom.height}
                sizes="(max-width: 760px) 100vw, 45vw"
                style={{
                  objectPosition: IMAGES.consultationRoom.objectPosition,
                }}
              />
            </div>
            <figcaption>Where you will meet her</figcaption>
          </figure>
          <figure className="rv d1">
            <div className="im">
              <Image
                src={IMAGES.psychotherapyRoom.src}
                alt={IMAGES.psychotherapyRoom.alt}
                width={IMAGES.psychotherapyRoom.width}
                height={IMAGES.psychotherapyRoom.height}
                sizes="(max-width: 760px) 100vw, 45vw"
                style={{
                  objectPosition: IMAGES.psychotherapyRoom.objectPosition,
                }}
              />
            </div>
            <figcaption>The therapy room</figcaption>
          </figure>
        </div>
      </div>
    </section>
  ),
  closing: (
    <p className="cta-pre">
      Through Hoping Horizons Clinic, Dr. Pallavi aims to make mental healthcare
      accessible, respectful and collaborative: a place where people feel
      comfortable talking about their concerns, understand their own mental
      health more clearly, and take an active part in decisions about their
      treatment.
    </p>
  ),
};

export const ANISH: DocData = {
  full: "Dr. Anish Kumar",
  first: "Dr. Anish",
  last: "Kumar",
  short: "Dr. Anish",
  eyebrow: "Pulmonologist · Chest physician",
  roleDeg: "MBBS, DNB Respiratory Medicine (NITRD)",
  roleTitle: "Consultant Pulmonologist, Hoping Horizons",
  bio: (
    <>
      Dr. Anish Kumar is a respiratory medicine specialist with over 11 years in
      lung care. He trained at the National Institute of Tuberculosis and
      Respiratory Diseases, Delhi, and treats asthma, COPD, TB, long-lasting
      cough and sleep apnoea, and performs bronchoscopy and pleuroscopy.
    </>
  ),
  pronoun: "his",
  sym: "sy-lungs",
  symvb: "-20 -10 280 240",
  heroImg: "/images/doctors/a-port.jpg",
  heroPos: "50% 18%",
  avatar: "/images/doctors/avatar-anish.jpg",
  otherAvatar: "/images/clinic/dr-pallavi-headshot-square.jpg",
  otherHref: "/doctors/dr-pallavi-rajhans/",
  regTitle: "Medical Council",
  facts: (
    <>
      <div>
        <small>Experience</small>
        <b>
          11+ <span className="it">years</span>
        </b>
      </div>
      <div>
        <small>Trained at</small>
        <b>NITRD, Delhi</b>
      </div>
      <div>
        <small>Sees</small>
        <b>Adults and teens</b>
      </div>
      <div>
        <small>Languages</small>
        <b>English, Hindi</b>
      </div>
    </>
  ),
  quote: (
    <>
      A cough or breathlessness is your body asking for attention.{" "}
      <span className="hl">
        I want you to leave knowing exactly what is happening in your chest,
      </span>{" "}
      and what we will do about it.
    </>
  ),
  trh1: "Trained at India's",
  trh2: "lung institute.",
  trlede:
    "From NITRD, the national institute for TB and respiratory diseases, to critical care and sleep medicine at a large Delhi hospital.",
  trimg: "/images/doctors/a-xray.jpg",
  timeline: (
    <>
      <li>
        <div className="c">
          <small>Medical degree</small>
          <b>MBBS</b>
          <p>Patna Medical College and Hospital (PMCH), Patna</p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>Specialist training</small>
          <b>DNB Respiratory Medicine</b>
          <p>
            National Institute of Tuberculosis and Respiratory Diseases (NITRD),
            Delhi
          </p>
          <p>
            India&apos;s national referral institute for TB and lung disease.
          </p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>Hospital</small>
          <b>Senior Resident</b>
          <p>NITRD, Delhi</p>
          <p>
            Hands-on care for complex TB, infections and chronic lung disease.
          </p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>Consultant</small>
          <b>Consultant</b>
          <p>
            Max Institute of Respiratory, Critical Care and Sleep Medicine,
            Delhi
          </p>
          <p>Respiratory, critical care and sleep medicine, including ECMO.</p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>Procedures</small>
          <b>Bronchoscopy and pleuroscopy</b>
          <p>Done at a suitable facility, arranged by the clinic.</p>
          <p>
            Looking inside the airways and chest to find and treat the cause.
          </p>
        </div>
      </li>
      <li>
        <div className="c">
          <small>Clinic</small>
          <b>Consultant Pulmonologist</b>
          <p>Hoping Horizons Clinic, East of Kailash</p>
          <p>Lung care alongside a psychiatrist, under one roof.</p>
        </div>
      </li>
    </>
  ),
  exh1: "Where he",
  exh2: "helps most.",
  exlede:
    "His main areas, from his own profile. Each links to a page that explains it in plain words.",
  expertise: (
    <>
      <Link className="rv d0" href="/pulmonology/asthma/">
        <span className="n">01</span>
        <span className="go">{ARR}</span>
        <h3>Asthma and COPD</h3>
        <p>
          Getting the diagnosis right, choosing the right inhaler and checking
          how you use it.
        </p>
      </Link>
      <Link className="rv d1" href="/pulmonology/tuberculosis/">
        <span className="n">02</span>
        <span className="go">{ARR}</span>
        <h3>Tuberculosis</h3>
        <p>
          Diagnosis and the full course of treatment, with support so it is not
          stopped early.
        </p>
      </Link>
      <Link className="rv d2" href="/pulmonology/procedures/">
        <span className="n">03</span>
        <span className="go">{ARR}</span>
        <h3>Bronchoscopy and procedures</h3>
        <p>Bronchoscopy, pleuroscopy and draining fluid around the lung.</p>
      </Link>
    </>
  ),
  also: [
    ["Chronic cough", "/pulmonology/chronic-cough/"],
    ["Sleep apnoea and snoring", "/pulmonology/sleep-apnoea/"],
    ["Chest infections", "/pulmonology/chest-infections/"],
    ["Interstitial lung disease", "/pulmonology/interstitial-lung-disease/"],
    ["Fluid around the lung", "/pulmonology/pleural-effusion/"],
    ["Breathing allergies", "/pulmonology/allergies/"],
    ["Quit smoking", "/quit-smoking/"],
  ],
  vislede:
    "Bring every inhaler you use and any X-rays or CT scans. Tests are chosen for your symptoms, never a fixed package.",
  visit: (
    <>
      <div>
        <b>Your story and an examination</b>
        <p>
          When it started, what makes it worse, smoke and dust at home or work,
          then a careful chest examination.
        </p>
        <em>First visit</em>
      </div>
      <div>
        <b>Only the tests you need</b>
        <p>
          Breathing tests, a chest X-ray or CT, or a sleep study, explained
          before anything is booked.
        </p>
        <em>At the clinic or arranged, as advised</em>
      </div>
      <div>
        <b>A plan you can follow</b>
        <p>
          The right inhaler or medicine, technique checked in the room, and a
          clear plan for bad days.
        </p>
        <em>Review visits</em>
      </div>
    </>
  ),
  rglede:
    "His experience spans hospital wards, critical care and research, which he brings to everyday clinic care.",
  recognition: (
    <>
      <div>
        <small>Special skills</small>
        <ul>
          <li>
            ECMO<span>Life support for the most serious lung failure</span>
          </li>
          <li>Bronchoscopy and pleuroscopy</li>
        </ul>
      </div>
      <div>
        <small>Research</small>
        <ul>
          <li>
            Publications in respiratory medicine
            <span>Contributor to academic papers</span>
          </li>
        </ul>
      </div>
      <div>
        <small>Memberships</small>
        <ul>
          <li>
            Professional society memberships
            <span>Ask at the clinic</span>
          </li>
        </ul>
      </div>
    </>
  ),
  schedule: "appointment",
  hoursnote: "Dr. Anish Kumar sees patients on appointment basis only.",
  tgh: (
    <>
      Lung condition and worried? <span className="it">That is common.</span>
    </>
  ),
  tgp: "Dr. Anish works alongside Dr. Pallavi Rajhans, psychiatrist, in the same clinic. When breathlessness brings anxiety or low mood, both are looked after, in one shared plan.",
  tgbtn: "Meet Dr. Pallavi",
  faq: (
    <>
      <details open>
        <summary>
          What should I bring to my first visit?<i></i>
        </summary>
        <p>
          Every inhaler and medicine you use, and any chest X-rays or CT scans
          (the actual films or the CD, not the report alone), plus recent blood
          tests.
        </p>
      </details>
      <details>
        <summary>
          Does he do bronchoscopy at the clinic?<i></i>
        </summary>
        <p>
          Bronchoscopy is done in a hospital procedure room. Dr. Anish will
          explain where and how before booking.
        </p>
      </details>
      <details>
        <summary>
          Does he treat TB?<i></i>
        </summary>
        <p>
          Yes. TB is curable with the full course of medicines, and he supports
          you through the whole course.
        </p>
      </details>
      <details>
        <summary>
          Can he help me quit smoking?<i></i>
        </summary>
        <p>
          Yes, together with Dr. Pallavi, who can help with the craving and the
          habit while Dr. Anish looks after your lungs.
        </p>
      </details>
    </>
  ),
  urgent: [
    "Sudden or severe breathlessness, or lips and fingertips turning blue",
    "Coughing up more than a little blood, or chest pain or fainting",
  ],
  ctah: (
    <>
      Breathe a little <span className="it">easier.</span>
    </>
  ),
};
