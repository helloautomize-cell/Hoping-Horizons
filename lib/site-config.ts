// lib/site-config.ts
import { isIndexable } from "./indexing";

export type DayHours = { open: string; close: string } | null; // 24h "HH:MM", IST

export const siteConfig = {
  name: "Hoping Horizons Clinic",
  tagline: "Bridging health and hope",
  domain: "hopinghorizonsclinic.com",
  url: "https://www.hopinghorizonsclinic.com",
  timezone: "Asia/Kolkata",
  locale: "en-IN",
  languages: ["English", "Hindi"],

  address: {
    building: "Doctors Plaza",
    unit: "F39",
    area: "East of Kailash",
    city: "New Delhi",
    pin: "110065",
    state: "Delhi",
    country: "IN",
    floor: "F39", // confirmed: floor/unit designation is F39, lift and parking available
    landmark: "Kailash Colony Metro Station",
    mapsUrl:
      "https://www.google.com/maps?cid=8189397135872944389&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF",
    mapsEmbed:
      "https://www.google.com/maps?cid=8189397135872944389&output=embed",
    geo: { lat: "28.555191", lng: "77.243154" },
  },

  phone: { display: "93106 31121", e164: "+919310631121" },
  whatsappNumber: "919310631121",
  email: "info@hopinghorizonsclinic.com",

  // Clinic hours, Monday first. Booking slots, open-now status, schedule charts and schema all derive from this.
  hours: {
    mon: { open: "16:00", close: "19:00" },
    tue: { open: "13:00", close: "16:00" },
    wed: { open: "13:00", close: "16:00" },
    thu: { open: "13:00", close: "16:00" },
    fri: { open: "16:00", close: "19:00" },
    sat: { open: "13:00", close: "17:00" },
    sun: null,
  } satisfies Record<string, DayHours>,
  holidaysNote:
    "Public holidays may change clinic hours; please check before you visit",
  phoneHours: "calls and WhatsApp messages are answered during clinic hours",
  bookingReplyTime: "usually within clinic hours, often the same day",

  doctors: {
    pallavi: {
      slug: "dr-pallavi-rajhans",
      name: "Dr. Pallavi Rajhans",
      short: "Dr. Pallavi",
      role: "Founder and Consultant Psychiatrist",
      alsoAt:
        "Senior Visiting Consultant, SAMA Hospital, Siri Fort Road, New Delhi",
      speciality: "Psychiatry",
      credentials: "MBBS, MD (Psychiatry), AIIMS New Delhi",
      alumni: "AIIMS New Delhi",
      alumniOf: [
        "AIIMS New Delhi",
        "Patna Medical College and Hospital",
      ],
      memberOfOrgs: [
        "Indian Psychiatric Society",
        "Indian Association for Social Psychiatry",
      ],
      award: "Balint Award, Indian Association for Social Psychiatry, 2023",
      email: "pallavirajhans525@gmail.com",
      registration: { council: "Delhi Medical Council", number: "61236" },
      languages: "English, Hindi",
      experience: "more than 10 years",
      sees: "Adults, elderly people, adolescents and women",
      image: "/images/clinic/dr-pallavi-headshot-square.jpg",
      days: "All clinic days", // confirmed: same timings for both doctors
    },
    anish: {
      slug: "dr-anish-kumar",
      name: "Dr. Anish Kumar",
      short: "Dr. Anish",
      role: "Consultant Pulmonologist",
      speciality: "Pulmonology",
      credentials: "MBBS, DNB (Respiratory Medicine), NITRD New Delhi",
      alumni: "NITRD New Delhi",
      registration: { council: "Delhi Medical Council", number: "61237" },
      languages: "English, Hindi",
      experience: "more than 11 years",
      days: "All clinic days", // confirmed: same timings for both doctors
    },
  },

  // Clinical psychologists are not doctors: kept in a separate block so one
  // can never be rendered as a doctor or as a Physician in JSON-LD. They do
  // not prescribe medicine. Photos are AI-enhanced versions of photos they
  // supplied (each psychologist approved her enhanced photo, Nov 2026).
  psychologists: {
    khushi: {
      slug: "khushi-dua",
      name: "Khushi Dua",
      title: "Clinical Psychologist",
      languages: "English, Hindi",
      registration: {
        council: "RCI",
        number: "CONFIRM", // RCI registration number, to show on the card
      },
      qualification: "CONFIRM", // exact wording for the card
      images: { card: "khushiDuaPortrait", avatar: "khushiDuaSquare" },
      cardLine:
        "Trauma-informed and queer-affirmative therapy for adults and young people.",
      focus: [
        "Mood disorders",
        "Anxiety",
        "OCD",
        "Personality disorders",
        "Psychological assessment",
      ],
      approach: ["CBT", "ACT", "DBT", "Trauma-informed", "Queer-affirmative"],
      profile: [
        "Khushi Dua is an RCI-certified clinical psychologist offering a trauma-informed and queer-affirmative approach to psychotherapy. She works with people across age groups, with a special focus on mood and anxiety disorders, OCD, personality disorders and psychological assessment.",
        "At the core of her practice is an empathetic, non-judgemental approach, free from labels and anchored in self-compassion. She draws on evidence-based therapies, including Cognitive Behaviour Therapy (CBT), Acceptance and Commitment Therapy (ACT) and Dialectical Behaviour Therapy (DBT), and tailors each session to the person in front of her.",
      ],
      onlineSessions: "offered where suitable",
    },
    avleen: {
      slug: "avleen-kaur",
      name: "Avleen Kaur",
      title: "Clinical Psychologist Associate",
      languages: "English, Hindi, Punjabi",
      registration: "CONFIRM", // RCI-registered, or under supervision?
      qualification: "CONFIRM",
      images: { card: "avleenKaurPortrait", avatar: "avleenKaurSquare" },
      cardLine:
        "Therapy for anxiety, low mood, relationships and managing emotions.",
      focus: [
        "Anxiety",
        "Depression",
        "Panic attacks",
        "Mood disorders",
        "OCD",
        "Relationships",
        "Anger",
        "Stress and emotions",
      ],
      approach: [] as string[],
      profile: [
        "Avleen Kaur is a clinical psychologist associate at Hoping Horizons. She works with anxiety, depression, panic attacks, mood disorders, personality disorders and OCD, as well as relationship difficulties, anger, stress and emotional regulation.",
      ],
      onlineSessions: "offered where suitable",
    },
  },

  emergency: { general: "112", ambulance: "108", teleManas: "14416" },
  onlineConsults:
    "offered, usually for follow-ups; a first visit is preferred in person when possible",
  fees: "Not published", // fees are never published; asked at booking
  paymentModes: "UPI, card and cash",
  insurance: "Not accepted",
  foundingYear: "2022", // per clinic correction, Nov 2026 (update pack said 2018)
  legalLastUpdated: "November 2026",
  googleProfiles: [
    "https://www.google.com/maps?cid=8189397135872944389&g_mp=CiVnb29nbGUubWFwcy5wbGFjZXMudjEuUGxhY2VzLkdldFBsYWNlEAMYASAF",
  ],
  social: [
    "https://www.practo.com/delhi/doctor/dr-pallavi-rajhans-psychiatrist",
    "https://www.practo.com/delhi/doctor/anish-kumar-1-pulmonologist",
  ],
  indexNowKey: "169c73995a37da1f6efcd1454970e46c",
  verification: {
    google: "",
    bing: "",
  },
  agency: {
    name: "Automize Media Labs",
    url: "https://www.automizemedialabs.com/",
  },
  siteIndexable: isIndexable, // production host indexes; previews stay noindex
} as const;
