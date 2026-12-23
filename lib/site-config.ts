// lib/site-config.ts
import { isIndexable } from "./indexing";

export type Session = { open: string; close: string }; // 24h "HH:MM", IST
export type DayHours = readonly Session[] | null; // null = closed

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
    // Map link and embed open Dr. Pallavi's own Google Business Profile (the
    // one with most reviews), per Automize, 23 Dec 2026. Same F39 address.
    mapsUrl: "https://www.google.com/maps?cid=14495470208496780945",
    mapsEmbed:
      "https://www.google.com/maps?cid=14495470208496780945&output=embed",
    geo: { lat: "28.555191", lng: "77.243154" },
  },

  phone: { display: "93106 31121", e164: "+919310631121" },
  whatsappNumber: "919310631121",
  email: "info@hopinghorizonsclinic.com",

  // Clinic hours (also Dr. Pallavi's hours), Monday first. One session a
  // day, confirmed by Dr. Pallavi on 23 Dec 2026. Booking slots, open-now
  // status, schedule charts and schema all derive from this. Dr. Anish has no
  // fixed hours.
  hours: {
    mon: [{ open: "10:00", close: "18:00" }],
    tue: [{ open: "10:00", close: "18:00" }],
    wed: [{ open: "10:00", close: "18:00" }],
    thu: [{ open: "10:00", close: "18:00" }],
    fri: [{ open: "10:00", close: "18:00" }],
    sat: [{ open: "10:00", close: "17:00" }],
    sun: null,
  } satisfies Record<string, DayHours>,
  hoursText:
    "Monday to Friday, 10 am to 6 pm. Saturday, 10 am to 5 pm. Closed on Sunday.",
  hoursShort: "Mon to Fri 10 am to 6 pm. Sat 10 am to 5 pm.",
  visitLengths: {
    psychiatryFirst: "30 to 40 min",
    psychiatryFollowUp: "15 to 20 min",
    therapySession: "45 to 50 min",
    lungVisit: "15 to 30 min",
  },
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
      credentials: "MBBS, MD (Psychiatry)",
      alumni: "AIIMS New Delhi",
      alumniOf: ["AIIMS New Delhi", "Patna Medical College and Hospital"],
      memberOfOrgs: [
        "Indian Psychiatric Society",
        "Indian Association for Social Psychiatry",
      ],
      award: "Balint Award, Indian Association for Social Psychiatry, 2023",
      email: "pallavirajhans525@gmail.com",
      qualifications: [
        {
          degree: "MBBS",
          institution: "Patna Medical College, Patna University",
          year: 2012,
        },
        {
          degree: "MD (Psychiatry)",
          institution:
            "All India Institute of Medical Sciences (AIIMS), New Delhi",
          year: 2018,
        },
      ],
      registration: {
        council: "Delhi Medical Council",
        number: "61236",
        since: 2013,
      },
      languages: "English, Hindi",
      experience: "more than 10 years",
      sees: "Adults, elderly people, adolescents and women",
      image: "/images/clinic/dr-pallavi-headshot-square.jpg",
      schedule: "clinic", // uses siteConfig.hours
      days: "All clinic hours",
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
      schedule: "appointment", // no fixed days or times, never show hours for him
      scheduleText: "On appointment basis only",
      days: "On appointment basis only",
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
      qualifications: [
        {
          degree: "M.Phil. (Clinical Psychology)",
          institution: "Amity University",
          year: 2024,
        },
      ],
      registration: {
        council: "Rehabilitation Council of India",
        number: "A101090",
        category: "Clinical Psychologist",
      },
      qualification: "M.Phil. (Clinical Psychology), Amity University",
      credentialLine:
        "M.Phil. (Clinical Psychology), Amity University · RCI CRR No. A101090",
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
        "Khushi Dua is an RCI-registered clinical psychologist (CRR No. A101090) with an M.Phil. in Clinical Psychology from Amity University, offering a trauma-informed and queer-affirmative approach to psychotherapy. She works with people across age groups, with a special focus on mood and anxiety disorders, OCD, personality disorders and psychological assessment.",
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
  // Google Business Profiles (CIDs checked on Google Maps, 23 Dec 2026).
  // The clinic's goes on the MedicalClinic node, Dr. Pallavi's on her
  // Physician node.
  googleBusiness: {
    clinic: "https://www.google.com/maps?cid=17203682683571074059",
    pallavi: "https://www.google.com/maps?cid=14495470208496780945",
  },
  googleProfiles: [
    "https://www.google.com/maps?cid=14495470208496780945",
    "https://www.google.com/maps?cid=17203682683571074059",
  ],
  // Practo pages, one per doctor; each goes in that doctor's own sameAs.
  practo: {
    pallavi:
      "https://www.practo.com/delhi/doctor/dr-pallavi-rajhans-psychiatrist",
    anish: "https://www.practo.com/delhi/doctor/anish-kumar-1-pulmonologist",
  },
  social: [
    "https://www.practo.com/delhi/doctor/dr-pallavi-rajhans-psychiatrist",
    "https://www.practo.com/delhi/doctor/anish-kumar-1-pulmonologist",
  ],
  // Official social profiles (doctor shared them, Dec 2026). Instagram is Dr.
  // Pallavi's own account; YouTube and the Facebook Page belong to the clinic.
  // Linked in the footer, contact page and doctor page; no follower counts.
  socialProfiles: {
    instagram: {
      label: "Instagram",
      handle: "@drpallavirajhans_psychiatrist",
      url: "https://www.instagram.com/drpallavirajhans_psychiatrist/",
      owner: "pallavi",
    },
    youtube: {
      label: "YouTube",
      handle: "@HopingHorizonsClinic",
      url: "https://www.youtube.com/channel/UCuqz0IQWfCvaCs3o4WC3UvQ",
      owner: "clinic",
    },
    facebook: {
      label: "Facebook",
      handle: "Hoping Horizons Clinic I Clinically Speaking",
      url: "https://www.facebook.com/people/Hoping-Horizons-Clinic-I-Clinically-Speaking/61586629709381/",
      owner: "clinic",
    },
  },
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
