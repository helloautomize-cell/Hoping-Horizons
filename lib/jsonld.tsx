// Combined JSON-LD @graph helpers. One <script> per page emits WebSite +
// MedicalClinic + Physician(s) + MedicalWebPage (+ MedicalCondition on
// condition pages, + FAQPage when a page has FAQs) with stable @id values.
import { siteConfig } from "./site-config";
import { IMAGES } from "./images";
import { weekSessions, DAY_NAMES, type Span } from "./hours";

function hoursGroupsRaw() {
  const m = new Map<string, { sessions: Span[]; days: string[] }>();
  weekSessions.forEach((s, i) => {
    if (!s) return;
    const k = JSON.stringify(s);
    const g = m.get(k) ?? { sessions: s, days: [] };
    g.days.push(DAY_NAMES[i]);
    m.set(k, g);
  });
  return [...m.values()];
}
import { CONTENT } from "./content/load";
import { embedUrl, watchUrl, type VideoLike } from "./social";

const U = siteConfig.url;
const A = siteConfig.address;

export const confirmed = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length > 0 && !v.includes("CONFIRM");

const physicianId = (key: "pallavi" | "anish") =>
  `${U}/doctors/${siteConfig.doctors[key].slug}/#physician`;

/** Resolve a frontmatter reviewer slug ("dr-pallavi-rajhans") to a doctor key. */
export function reviewerKey(slug?: string): "pallavi" | "anish" | undefined {
  if (!slug) return undefined;
  if (slug === siteConfig.doctors.pallavi.slug) return "pallavi";
  if (slug === siteConfig.doctors.anish.slug) return "anish";
  return undefined;
}

/** Doctor keys a content page belongs to (explicit doctor field, else hub). */
export function doctorKeysFor(data: {
  doctor?: string;
  hub?: string;
}): ("pallavi" | "anish")[] {
  const doc = data.doctor;
  if (doc === "pallavi" || doc === "anish") return [doc];
  if (doc === "both") return ["pallavi", "anish"];
  if (data.hub === "psychiatry") return ["pallavi"];
  if (data.hub === "pulmonology") return ["anish"];
  return ["pallavi", "anish"];
}

function serviceNodeType(url: string) {
  if (/test|study|spirometry/.test(url)) return "MedicalTest";
  if (/therapy|counselling/.test(url)) return "MedicalTherapy";
  return "MedicalProcedure";
}

// Per-page `about` node for services (A4): MedicalTest for the two test
// pages, MedicalTherapy for counselling, plain MedicalProcedure for
// procedures, and MedicalProcedure + NoninvasiveProcedure for the other
// services (assessments and reviews). Practical rows feed preparation /
// followup / howPerformed, in plain text.
const TEST_SLUGS = new Set(["breathing-tests", "sleep-study"]);

export function serviceNode(opts: {
  path: string;
  name: string;
  description?: string;
  alternateNames?: string[];
  practical?: { title: string; text: string }[];
}) {
  const slug = opts.path.split("/").filter(Boolean).pop() ?? "";
  const type = TEST_SLUGS.has(slug)
    ? "MedicalTest"
    : slug === "therapy-and-counselling"
      ? "MedicalTherapy"
      : "MedicalProcedure";
  const row = (...labels: string[]) => {
    for (const r of opts.practical ?? []) {
      if (labels.some((l) => r.title.toLowerCase().startsWith(l)))
        return r.text;
    }
    return undefined;
  };
  const preparation = row("how to prepare");
  const followup = row("when you get results");
  const howPerformed = row("on the day", "on the night");
  return {
    "@type": type,
    "@id": `${U}${opts.path}#service`,
    name: opts.name,
    url: `${U}${opts.path}`,
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.alternateNames?.length
      ? { alternateName: opts.alternateNames }
      : {}),
    ...(type === "MedicalProcedure" && slug !== "procedures"
      ? { procedureType: "NoninvasiveProcedure" }
      : {}),
    ...(preparation ? { preparation } : {}),
    ...(followup ? { followup } : {}),
    ...(howPerformed ? { howPerformed } : {}),
  };
}

function openingHours() {
  const hm = (h: number) =>
    `${String(Math.floor(h)).padStart(2, "0")}:${String(Math.round((h % 1) * 60)).padStart(2, "0")}`;
  // Days with identical sessions share one entry per session.
  return hoursGroupsRaw().flatMap((g) =>
    g.sessions.map((s) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: g.days.length === 1 ? g.days[0] : g.days,
      opens: hm(s[0]),
      closes: hm(s[1]),
    })),
  );
}

export function webSiteNode() {
  return {
    "@type": "WebSite",
    "@id": `${U}/#website`,
    url: U,
    name: siteConfig.name,
    inLanguage: "en-IN",
    publisher: { "@id": `${U}/#clinic` },
  };
}

export function clinicNode() {
  const hasGeo = confirmed(A.geo.lat) && confirmed(A.geo.lng);
  // Only pages about the clinic itself; each doctor's own profiles go on
  // their Physician node.
  const sameAs = [
    siteConfig.googleBusiness.clinic,
    siteConfig.socialProfiles.youtube.url,
    siteConfig.socialProfiles.facebook.url,
  ];
  return {
    "@type": "MedicalClinic",
    "@id": `${U}/#clinic`,
    name: siteConfig.name,
    url: U,
    telephone: siteConfig.phone.e164,
    email: siteConfig.email,
    medicalSpecialty: ["Psychiatric", "Pulmonary"],
    address: {
      "@type": "PostalAddress",
      streetAddress: `${A.unit}, ${A.building}, ${A.area}`,
      addressLocality: A.city,
      postalCode: A.pin,
      addressRegion: A.state,
      addressCountry: A.country,
    },
    openingHoursSpecification: openingHours(),
    hasMap: siteConfig.googleBusiness.clinic,
    areaServed: [
      { "@type": "City", name: "New Delhi" },
      { "@type": "AdministrativeArea", name: "Delhi NCR" },
      ...(hasGeo
        ? [
            {
              "@type": "GeoCircle",
              geoMidpoint: {
                "@type": "GeoCoordinates",
                latitude: A.geo.lat,
                longitude: A.geo.lng,
              },
              geoRadius: "100000", // 100 km
            },
          ]
        : []),
    ],
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.phone.e164,
      contactType: "appointments",
      areaServed: "New Delhi",
      availableLanguage: [...siteConfig.languages],
    },
    identifier: {
      "@type": "PropertyValue",
      propertyID: "country",
      value: A.country,
    },
    founder: { "@id": physicianId("pallavi") },
    ...(hasGeo
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: A.geo.lat,
            longitude: A.geo.lng,
          },
        }
      : {}),
    ...(confirmed(siteConfig.foundingYear)
      ? { foundingDate: siteConfig.foundingYear }
      : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function physicianNode(key: "pallavi" | "anish") {
  const d = siteConfig.doctors[key];
  const pageUrl = `${U}/doctors/${d.slug}/`;
  const reg = d.registration;
  const identifier =
    typeof reg === "object"
      ? confirmed(reg.number)
        ? {
            "@type": "PropertyValue",
            propertyID: `${reg.council} registration`,
            name: "Medical registration",
            value: reg.number,
          }
        : undefined
      : confirmed(reg)
        ? {
            "@type": "PropertyValue",
            name: "Medical registration",
            value: reg,
          }
        : undefined;
  const pages = CONTENT.filter(
    (x): x is Extract<(typeof CONTENT)[number], { kind: "page" }> =>
      x.kind === "page" && doctorKeysFor(x.data).includes(key),
  );
  const services = pages.filter((x) => x.data.type === "service");
  return {
    "@type": "Physician",
    "@id": `${pageUrl}#physician`,
    name: d.name,
    url: pageUrl,
    medicalSpecialty:
      d.speciality === "Psychiatry" ? "Psychiatric" : "Pulmonary",
    description: `${d.role}, ${d.credentials}`,
    worksFor: { "@id": `${U}/#clinic` },
    ...("memberOfOrgs" in d
      ? { memberOf: d.memberOfOrgs.map((name) => ({ name })) }
      : { memberOf: { "@id": `${U}/#clinic` } }),
    affiliation: { "@id": `${U}/#clinic` },
    alumniOf: ("alumniOf" in d ? d.alumniOf : [d.alumni]).map((name) => ({
      "@type": "CollegeOrUniversity",
      name,
    })),
    ...("award" in d ? { award: d.award } : {}),
    hasCredential:
      "qualifications" in d
        ? [
            ...d.qualifications.map((q) => ({
              "@type": "EducationalOccupationalCredential",
              credentialCategory: "degree",
              name: q.degree,
              recognizedBy: {
                "@type": "CollegeOrUniversity",
                name: q.institution.includes("AIIMS")
                  ? "All India Institute of Medical Sciences, New Delhi"
                  : q.institution.includes("Patna University")
                    ? "Patna University"
                    : q.institution,
              },
              dateCreated: String(q.year),
            })),
            ...(confirmed(d.registration.number)
              ? [
                  {
                    "@type": "EducationalOccupationalCredential",
                    credentialCategory: "license",
                    name: "Medical registration",
                    identifier: d.registration.number,
                    recognizedBy: {
                      "@type": "Organization",
                      name: d.registration.council,
                    },
                  },
                ]
              : []),
          ]
        : {
            "@type": "EducationalOccupationalCredential",
            credentialCategory: "degree",
            name: d.credentials,
          },
    knowsAbout: pages.map((x) => x.data.title),
    availableService: services.map((s) => ({
      "@type": serviceNodeType(s.data.url),
      name: s.data.title,
      url: `${U}${s.data.url}`,
    })),
    ...("image" in d ? { image: `${U}${d.image}` } : {}),
    ...(identifier ? { identifier } : {}),
    sameAs:
      key === "pallavi"
        ? [
            siteConfig.googleBusiness.pallavi,
            siteConfig.practo.pallavi,
            siteConfig.socialProfiles.instagram.url,
          ]
        : [siteConfig.practo.anish],
    ...(key === "pallavi" ? { hasMap: siteConfig.googleBusiness.pallavi } : {}),
    ...(confirmed(d.languages)
      ? { knowsLanguage: d.languages.split(",").map((s) => s.trim()) }
      : {}),
  };
}

/** A clinical psychologist is a Person, never a Physician. */
export function psychologistNode(key: keyof typeof siteConfig.psychologists) {
  const p = siteConfig.psychologists[key];
  return {
    "@type": "Person",
    "@id": `${U}/doctors/#${p.slug}`,
    name: p.name,
    jobTitle: p.title,
    url: `${U}/doctors/`,
    image: `${U}${IMAGES[p.images.card].src}`,
    worksFor: { "@id": `${U}/#clinic` },
    ...("qualifications" in p
      ? {
          hasCredential: [
            ...p.qualifications.map((q) => ({
              "@type": "EducationalOccupationalCredential",
              credentialCategory: "degree",
              name: q.degree,
              recognizedBy: {
                "@type": "CollegeOrUniversity",
                name: q.institution,
              },
              dateCreated: String(q.year),
            })),
            ...(typeof p.registration === "object" &&
            confirmed(p.registration.number)
              ? [
                  {
                    "@type": "EducationalOccupationalCredential",
                    credentialCategory: "license",
                    name: "RCI registration (Central Rehabilitation Register)",
                    identifier: p.registration.number,
                    recognizedBy: {
                      "@type": "Organization",
                      name: p.registration.council,
                    },
                  },
                ]
              : []),
          ],
        }
      : {}),
    ...(confirmed(p.languages)
      ? { knowsLanguage: p.languages.split(",").map((s) => s.trim()) }
      : {}),
  };
}

export function medicalWebPageNode(opts: {
  path: string;
  name: string;
  description: string;
  type?: string; // ContactPage, CollectionPage — defaults to MedicalWebPage
  reviewedBy?: "pallavi" | "anish";
  lastReviewed?: string;
  about?: object;
  citation?: object[];
}) {
  return {
    "@type": opts.type ?? "MedicalWebPage",
    "@id": `${U}${opts.path}#webpage`,
    url: `${U}${opts.path}`,
    name: opts.name,
    description: opts.description,
    inLanguage: "en-IN",
    audience: { "@type": "Patient" },
    isPartOf: { "@id": `${U}/#website` },
    about: opts.about ?? { "@id": `${U}/#clinic` },
    ...(opts.reviewedBy
      ? { reviewedBy: { "@id": physicianId(opts.reviewedBy) } }
      : {}),
    ...(confirmed(opts.lastReviewed)
      ? { lastReviewed: opts.lastReviewed }
      : {}),
    ...(opts.citation?.length ? { citation: opts.citation } : {}),
  };
}

/** VideoObject for an approved, embedded short video on a page. YouTube
 *  thumbnails are referenced by URL (never copied); Instagram has no stable
 *  thumbnail URL, so thumbnailUrl appears there only once a poster exists. */
export function videoObjectNode(path: string, v: VideoLike) {
  const thumb = v.poster
    ? `${U}${v.poster}`
    : v.platform === "youtube"
      ? `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`
      : undefined;
  return {
    "@type": "VideoObject",
    "@id": `${U}${path}#video-${v.id}`,
    name: v.title,
    description: `${v.title}. Short educational video by Dr. Pallavi Rajhans, psychiatrist at ${siteConfig.name}. It does not replace a consultation.`,
    uploadDate: v.uploadDate,
    duration: `PT${Math.round(v.durationSec)}S`,
    embedUrl: embedUrl(v),
    url: watchUrl(v),
    ...(thumb ? { thumbnailUrl: thumb } : {}),
    inLanguage: "en",
    creator: { "@id": physicianId("pallavi") },
    publisher: { "@id": `${U}/#clinic` },
    isPartOf: { "@id": `${U}${path}#webpage` },
  };
}

/** One CreativeWork per authored source (A4): name, publisher org, year, url. */
export function citationNodes(
  sources: {
    org: string;
    title: string;
    year?: string | number;
    url?: string;
  }[],
) {
  return sources.map((s) => ({
    "@type": "CreativeWork",
    name: s.title,
    publisher: { "@type": "Organization", name: s.org },
    ...(s.year ? { datePublished: String(s.year) } : {}),
    ...(s.url ? { url: s.url } : {}),
  }));
}

export function conditionNode(opts: {
  path: string;
  name: string;
  description?: string;
  alternateNames?: string[];
}) {
  return {
    "@type": "MedicalCondition",
    "@id": `${U}${opts.path}#condition`,
    name: opts.name,
    url: `${U}${opts.path}`,
    ...(opts.description ? { description: opts.description } : {}),
    ...(opts.alternateNames?.length
      ? { alternateName: opts.alternateNames }
      : {}),
  };
}

/** ItemList of a hub or index page's children (services, conditions, posts). */
export function itemListNode(
  path: string,
  items: { url: string; name: string }[],
) {
  return {
    "@type": "ItemList",
    "@id": `${U}${path}#list`,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${U}${it.url}`,
      name: it.name,
    })),
  };
}

export function faqPageNode(path: string, items: { q: string; a: string }[]) {
  return {
    "@type": "FAQPage",
    "@id": `${U}${path}#faq`,
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

export function blogPostingNode(opts: {
  path: string;
  headline: string;
  description: string;
  datePublished: string; // ISO yyyy-mm-dd
  dateModified?: string;
  author: "pallavi" | "anish";
  reviewedBy?: "pallavi" | "anish";
}) {
  const authorDoc = siteConfig.doctors[opts.author];
  return {
    "@type": "BlogPosting",
    "@id": `${U}${opts.path}#article`,
    headline: opts.headline,
    description: opts.description,
    inLanguage: "en-IN",
    datePublished: opts.datePublished,
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    mainEntityOfPage: `${U}${opts.path}`,
    author: { "@id": `${U}/doctors/${authorDoc.slug}/#physician` },
    ...(opts.reviewedBy
      ? { reviewedBy: { "@id": physicianId(opts.reviewedBy) } }
      : {}),
    publisher: { "@id": `${U}/#clinic` },
    isPartOf: { "@id": `${U}${opts.path}#webpage` },
  };
}

/** Wrap nodes in a single @graph document. */
export function graph(nodes: object[]) {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
