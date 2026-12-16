// Single source for site navigation.
export type NavLink = { href: string; label: string; icon?: string };

export type HubKey = "psychiatry" | "pulmonology";

export type Hub = {
  key: HubKey;
  label: string;
  href: string;
  doctor: "pallavi" | "anish";
  avatar: string;
  services: NavLink[];
  conditions: NavLink[];
};

export const HUBS: Hub[] = [
  {
    key: "psychiatry",
    label: "Psychiatry",
    href: "/psychiatry/",
    doctor: "pallavi",
    avatar: "/images/clinic/dr-pallavi-headshot-square.jpg",
    services: [
      {
        href: "/psychiatry/psychiatric-assessment/",
        label: "Psychiatric assessment",
        icon: "I-ASSESS",
      },
      {
        href: "/psychiatry/medication-review/",
        label: "Medicine review",
        icon: "I-MED",
      },
      {
        href: "/psychiatry/therapy-and-counselling/",
        label: "Therapy and counselling (CBT)",
        icon: "I-TALK",
      },
      {
        href: "/psychiatry/child-and-adolescent/",
        label: "Child and teen mental health",
        icon: "I-CHILD",
      },
      {
        href: "/psychiatry/womens-mental-health/",
        label: "Women's mental health",
        icon: "I-WOMEN",
      },
      {
        href: "/psychiatry/addiction/",
        label: "Addiction and de-addiction",
        icon: "I-ADD",
      },
    ],
    conditions: [
      {
        href: "/psychiatry/anxiety/",
        label: "Anxiety and panic",
        icon: "I-ANX",
      },
      { href: "/psychiatry/depression/", label: "Depression", icon: "I-DEP" },
      { href: "/psychiatry/ocd/", label: "OCD", icon: "I-OCD" },
      {
        href: "/psychiatry/bipolar-disorder/",
        label: "Bipolar disorder",
        icon: "I-BIP",
      },
      {
        href: "/psychiatry/psychosis/",
        label: "Schizophrenia and psychosis",
        icon: "I-PSY",
      },
      { href: "/psychiatry/adhd/", label: "ADHD", icon: "I-ADHD" },
      {
        href: "/psychiatry/insomnia/",
        label: "Sleep problems and insomnia",
        icon: "I-MOON",
      },
      {
        href: "/psychiatry/stress-and-burnout/",
        label: "Stress and burnout",
        icon: "I-STRESS",
      },
      {
        href: "/psychiatry/trauma-and-ptsd/",
        label: "Trauma, grief and PTSD",
        icon: "I-TRA",
      },
      {
        href: "/psychiatry/autism/",
        label: "Autism assessment",
        icon: "I-AUT",
      },
    ],
  },
  {
    key: "pulmonology",
    label: "Pulmonology",
    href: "/pulmonology/",
    doctor: "anish",
    avatar: "/images/doctors/avatar-anish.jpg",
    services: [
      {
        href: "/pulmonology/lung-assessment/",
        label: "Lung assessment",
        icon: "I-LUNGCHECK",
      },
      {
        href: "/pulmonology/breathing-tests/",
        label: "Breathing tests (spirometry, PFT)",
        icon: "I-SPIRO",
      },
      {
        href: "/pulmonology/sleep-study/",
        label: "Sleep study",
        icon: "I-SLP",
      },
      {
        href: "/pulmonology/procedures/",
        label: "Bronchoscopy and procedures",
        icon: "I-SCOPE",
      },
      {
        href: "/pulmonology/inhaler-and-medicine-review/",
        label: "Inhaler and medicine review",
        icon: "I-INHALER",
      },
    ],
    conditions: [
      { href: "/pulmonology/asthma/", label: "Asthma", icon: "I-ASTHMA" },
      { href: "/pulmonology/copd/", label: "COPD", icon: "I-COPD" },
      {
        href: "/pulmonology/chronic-cough/",
        label: "Chronic cough",
        icon: "I-COUGH",
      },
      {
        href: "/pulmonology/tuberculosis/",
        label: "Tuberculosis (TB)",
        icon: "I-TB",
      },
      {
        href: "/pulmonology/interstitial-lung-disease/",
        label: "Interstitial lung disease",
        icon: "I-ILD",
      },
      {
        href: "/pulmonology/sleep-apnoea/",
        label: "Sleep apnoea and snoring",
        icon: "I-SLP",
      },
      {
        href: "/pulmonology/chest-infections/",
        label: "Pneumonia and chest infections",
        icon: "I-INF",
      },
      {
        href: "/pulmonology/pleural-effusion/",
        label: "Fluid around the lung",
        icon: "I-PLE",
      },
      {
        href: "/pulmonology/allergies/",
        label: "Breathing allergies",
        icon: "I-ALL",
      },
    ],
  },
];

export type TopItem = { href: string; label: string; mega?: HubKey | "doctors" };

export const TOP_NAV: TopItem[] = [
  { href: "/psychiatry/", label: "Psychiatry", mega: "psychiatry" },
  { href: "/pulmonology/", label: "Pulmonology", mega: "pulmonology" },
  { href: "/where-to-start/", label: "Where to start" },
  { href: "/doctors/", label: "Doctors", mega: "doctors" },
  { href: "/answers/", label: "Answers" },
  { href: "/patient-guides/", label: "Patient guides" },
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
];

// Footer columns.
export const FOOTER_COLS: { title: string; links: NavLink[] }[] = [
  {
    title: "Psychiatry",
    links: [
      { href: "/psychiatry/", label: "Psychiatry" },
      {
        href: "/psychiatry/psychiatric-assessment/",
        label: "Psychiatric assessment",
      },
      {
        href: "/psychiatry/therapy-and-counselling/",
        label: "Therapy and counselling",
      },
      { href: "/psychiatry/anxiety/", label: "Anxiety" },
      { href: "/psychiatry/depression/", label: "Depression" },
    ],
  },
  {
    title: "Pulmonology",
    links: [
      { href: "/pulmonology/", label: "Pulmonology" },
      { href: "/pulmonology/lung-assessment/", label: "Lung assessment" },
      { href: "/pulmonology/asthma/", label: "Asthma" },
      { href: "/pulmonology/copd/", label: "COPD" },
      { href: "/pulmonology/sleep-apnoea/", label: "Sleep apnoea" },
    ],
  },
  {
    title: "Clinic",
    links: [
      { href: "/about/", label: "About" },
      { href: "/doctors/", label: "Doctors" },
      { href: "/where-to-start/", label: "Where to start" },
      { href: "/first-visit/", label: "First visit" },
      { href: "/contact/", label: "Contact" },
      { href: "/faqs/", label: "FAQs" },
      { href: "/mind-and-lungs/", label: "Mind and lungs" },
      { href: "/quit-smoking/", label: "Quit smoking" },
      { href: "/online-consultation/", label: "Online consultation" },
      {
        href: "/visiting-from-outside-delhi/",
        label: "Visiting from outside Delhi",
      },
      { href: "/answers/", label: "Patient answers" },
      { href: "/patient-guides/", label: "Patient guides" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy-policy/", label: "Privacy policy" },
      { href: "/terms/", label: "Terms of use" },
      { href: "/medical-disclaimer/", label: "Medical disclaimer" },
      { href: "/editorial-policy/", label: "Editorial and review policy" },
      { href: "/patient-rights/", label: "Patient rights" },
      {
        href: "/appointments-and-cancellations/",
        label: "Appointments and cancellations",
      },
      { href: "/accessibility/", label: "Accessibility statement" },
    ],
  },
];

// Old URL redirects from the previous site. Single-hop 301s.
export const REDIRECTS: Record<string, string> = {
  "/all-doctors/": "/doctors/",
  "/all-doctors/dr-pallavi-rajhans/": "/doctors/dr-pallavi-rajhans/",
  "/all-doctors/dr-anish-kumar/": "/doctors/dr-anish-kumar/",
  "/all-services/": "/where-to-start/",
  "/psychiatry-services/": "/psychiatry/",
  "/pulmonary-services/": "/pulmonology/",
  "/anxiety-treatment/": "/psychiatry/anxiety/",
  "/depression-treatment/": "/psychiatry/depression/",
  "/all-services/comprehensive-psychiatric-assessments/":
    "/psychiatry/psychiatric-assessment/",
  "/all-services/medication-management/": "/psychiatry/medication-review/",
  "/all-services/individual-therapy-counseling/":
    "/psychiatry/therapy-and-counselling/",
  "/all-services/comprehensive-pulmonology-assessment/":
    "/pulmonology/lung-assessment/",
  "/all-services/consultation-for-pulmonary-assessment/":
    "/pulmonology/lung-assessment/",
  "/all-services/medication-management-for-pulmonary-health/":
    "/pulmonology/inhaler-and-medicine-review/",
  "/all-services/diagnostic-and-therapeutic-interventions/":
    "/pulmonology/procedures/",
  "/blog/": "/patient-guides/",
  "/2025/05/13/": "/patient-guides/",
  "/what-is-the-difference-between-stress-and-anxiety/":
    "/patient-guides/stress-vs-anxiety/",
  "/health-library/": "/patient-guides/",
  "/health-library/stress-vs-anxiety/": "/patient-guides/stress-vs-anxiety/",
  "/health-library/types-of-anxiety-disorders/":
    "/patient-guides/types-of-anxiety-disorders/",
  "/health-library/panic-attack-or-heart-attack/":
    "/patient-guides/panic-attack-or-heart-attack/",
  "/health-library/health-anxiety/": "/patient-guides/health-anxiety/",
  "/health-library/grounding-techniques-panic-attack/":
    "/patient-guides/grounding-techniques-panic-attack/",
  "/health-library/social-anxiety-vs-shyness/":
    "/patient-guides/social-anxiety-vs-shyness/",
  "/health-library/generalised-anxiety-disorder/":
    "/patient-guides/generalised-anxiety-disorder/",
  "/health-library/high-functioning-depression/":
    "/patient-guides/high-functioning-depression/",
  "/health-library/depression-relapse-prevention/":
    "/patient-guides/depression-relapse-prevention/",
  "/health-library/depression-in-men/": "/patient-guides/depression-in-men/",
  "/health-library/depression-in-elderly/":
    "/patient-guides/depression-in-elderly/",
  "/health-library/supporting-family-member-with-depression/":
    "/patient-guides/supporting-family-member-with-depression/",
  "/health-library/seasonal-mood-changes-delhi-winter/":
    "/patient-guides/seasonal-mood-changes-delhi-winter/",
};

// Old demo URLs that answer 410 Gone (author, category, demo pages).
export const GONE_PREFIXES = ["/author/", "/category/"];

// The proxy matcher is a broad page pattern in proxy.ts (it must
// also normalize trailing slashes for non-old URLs), not this list.
