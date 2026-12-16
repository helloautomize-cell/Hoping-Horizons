// /llms.txt and /llms-full.txt generated from the content pipeline at build.
// llms.txt is the index (NAP, hours, grouped links); llms-full.txt carries the
// same facts plus every page's text. Authoring annotations, HTML comments and
// [CONFIRM] tokens are stripped so nothing unfinished ships publicly.
import { CONTENT, type Doc } from "./content/load";
import { DESIGNED_FAQS } from "./designed-faqs";
import { siteConfig } from "./site-config";
import { approvedVideos, clock, PLATFORM_LABEL, watchUrl } from "./social";
import type { PageFrontmatter } from "./content/schema";

const U = siteConfig.url;
const A = siteConfig.address;

const HOURS_LINE = `${siteConfig.hoursText} Dr. Anish Kumar sees patients on appointment basis only`;

const ADDRESS_LINE = `${A.unit}, ${A.building}, ${A.area}, ${A.city} ${A.pin}`;
const isConfirm = (v: unknown) =>
  typeof v === "string" && v.includes("CONFIRM");

function summary(): string {
  return [
    `# ${siteConfig.name}`,
    ``,
    `> ${siteConfig.name} is a psychiatry and pulmonology clinic at ${ADDRESS_LINE}. ` +
      `${siteConfig.doctors.pallavi.name} (${siteConfig.doctors.pallavi.speciality.toLowerCase()}) and ` +
      `${siteConfig.doctors.anish.name} (${siteConfig.doctors.anish.speciality.toLowerCase()}) see patients in person; ` +
      `appointment requests are sent by the patient through WhatsApp or a phone call, and are not stored by the website.`,
    ``,
    `## Key facts`,
    ``,
    `- Address: ${ADDRESS_LINE}, India.`,
    isConfirm(A.landmark) ? `` : `- Landmark: ${A.landmark}.`,
    `- Phone: ${siteConfig.phone.display} (${siteConfig.phone.e164}).`,
    `- WhatsApp: +${siteConfig.whatsappNumber}.`,
    `- Email: ${siteConfig.email}.`,
    `- Hours (IST): ${HOURS_LINE}.`,
    isConfirm(siteConfig.phoneHours)
      ? ``
      : `- Calls answered: ${siteConfig.phoneHours}.`,
    isConfirm(siteConfig.bookingReplyTime)
      ? ``
      : `- Booking replies: ${siteConfig.bookingReplyTime}.`,
    `- Languages spoken: ${siteConfig.languages.join(", ")}.`,
    `- Consultations: in person at the clinic.`,
    isConfirm(siteConfig.onlineConsults)
      ? ``
      : `- Online consultations: ${siteConfig.onlineConsults}.`,
    `- Fees: not published online; ask at booking.`,
    `- Emergency: ${siteConfig.emergency.general} (general), ${siteConfig.emergency.ambulance} (ambulance). ` +
      `Mental health crisis: Tele-MANAS ${siteConfig.emergency.teleManas}, free, 24x7.`,
    `- Patients come from: East of Kailash, Kailash Colony, Lajpat Nagar, Greater Kailash, Nehru Place, Kalkaji, Defence Colony and the rest of South Delhi.`,
    ``,
    `## Which doctor for which problem`,
    ``,
    `- Anxiety, depression, OCD, sleep problems, ADHD, bipolar disorder (BPAD), stress, women's mental health, adolescent mental health and addiction: ${siteConfig.doctors.pallavi.name}, psychiatrist.`,
    `- Cough that will not settle, breathlessness, asthma, COPD, TB, snoring and sleep apnoea, abnormal chest X-ray or CT: ${siteConfig.doctors.anish.name}, pulmonologist.`,
    `- Smoking, or low mood or anxiety alongside a lung condition: both doctors plan care together.`,
    ``,
    `## Words patients use (English, Hindi)`,
    ``,
    `- Depression: udasi, mann nahi lagta`,
    `- Anxiety: ghabrahat, bechaini`,
    `- Sleep problems: neend na aana`,
    `- Breathlessness: saans phoolna`,
    `- Cough: khansi; TB: tapedik`,
    ``,
  ]
    .filter((l, i, arr) => !(l === "" && arr[i - 1] === ""))
    .join("\n");
}

// A few real patient questions from the site's FAQ sets, with the page that
// answers them. Helps an agent point a user at the right URL directly.
function questionsSection(): string {
  const picks: { q: string; url: string }[] = [];
  for (const [url, faqs] of Object.entries(DESIGNED_FAQS)) {
    for (const f of faqs) {
      if (picks.length < 12) picks.push({ q: f.q, url });
    }
  }
  if (!picks.length) return "";
  const lines = picks.map((p) => `- ${p.q} (${U}${p.url})`);
  return `## Questions patients ask\n\n${lines.join("\n")}\n\n- [All FAQs](${U}/faqs/)\n`;
}

// External profiles (Google Business, Practo, socials) once confirmed.
function profilesSection(): string {
  const profiles = [...siteConfig.googleProfiles, ...siteConfig.social];
  const sp = siteConfig.socialProfiles;
  const socials = [
    `- Instagram (Dr. Pallavi Rajhans): ${sp.instagram.url}`,
    `- YouTube (${siteConfig.name}): ${sp.youtube.url}`,
    `- Facebook (${siteConfig.name}): ${sp.facebook.url}`,
  ];
  return `## Profiles\n\n${[...profiles.map((p) => `- ${p}`), ...socials].join("\n")}\n`;
}

// Approved short videos embedded on condition and service pages.
function videosSection(): string {
  const lines: string[] = [];
  for (const d of CONTENT) {
    if (d.kind !== "page") continue;
    const fm = d.data as PageFrontmatter;
    for (const v of approvedVideos(fm.videos).embeds) {
      lines.push(
        `- ${v.title} (${PLATFORM_LABEL[v.platform]}, ${clock(v.durationSec)}), on ${U}${fm.url}: ${watchUrl(v)}`,
      );
    }
  }
  if (!lines.length) return "";
  return `## Short videos by Dr. Pallavi Rajhans\n\nEducational explainers; they do not replace a consultation.\n\n${lines.join("\n")}\n`;
}

function section(title: string, docs: Doc[]): string {
  if (!docs.length) return "";
  const lines = docs.map(
    (d) => `- [${d.data.title}](${U}${d.data.url}): ${d.data.description}`,
  );
  return `## ${title}\n\n${lines.join("\n")}\n`;
}

const byKind = (k: Doc["kind"]) => CONTENT.filter((d) => d.kind === k);
const libraryPosts = CONTENT.filter(
  (d): d is Extract<Doc, { kind: "library-post" }> => d.kind === "library-post",
);
const pagesIn = (hub: string, type: "service" | "condition") =>
  CONTENT.filter(
    (d) => d.kind === "page" && d.data.hub === hub && d.data.type === type,
  );

const CREDIT_LINE = `\nWebsite powered by ${siteConfig.agency.name} (${siteConfig.agency.url})\n`;

export function llmsIndex(): string {
  return (
    summary() +
    `\n## Doctors\n\n` +
    `- [${siteConfig.doctors.pallavi.name}](${U}/doctors/${siteConfig.doctors.pallavi.slug}/): ${siteConfig.doctors.pallavi.role}. ${siteConfig.doctors.pallavi.credentials}. Languages: ${siteConfig.doctors.pallavi.languages}.\n` +
    `- [${siteConfig.doctors.anish.name}](${U}/doctors/${siteConfig.doctors.anish.slug}/): ${siteConfig.doctors.anish.role}. ${siteConfig.doctors.anish.credentials}. Languages: ${siteConfig.doctors.anish.languages}.\n` +
    `- [Home](${U}/): ${siteConfig.name}, ${siteConfig.tagline.toLowerCase()}.\n\n` +
    [
      questionsSection(),
      section("Psychiatry services", pagesIn("psychiatry", "service")),
      section("Psychiatry conditions", pagesIn("psychiatry", "condition")),
      section("Pulmonology services", pagesIn("pulmonology", "service")),
      section("Pulmonology conditions", pagesIn("pulmonology", "condition")),
      section("Hubs", byKind("hub")),
      section("Visit and clinic", byKind("standard")),
      section(
        "Patient guides",
        libraryPosts.filter((d) => d.data.section === "guides"),
      ),
      section(
        "Patient answers",
        libraryPosts.filter((d) => d.data.section === "answers"),
      ),
      section("Legal", byKind("legal")),
      profilesSection(),
      videosSection(),
    ]
      .filter(Boolean)
      .join("\n") +
    CREDIT_LINE
  );
}

// Authoring-only lines that must never ship: build notes, annotation hints
// and unresolved-confirm scaffolding.
const DROP_LINE =
  /^(Groups \(jump links|Filter chips:|Card format:|\(Show as|\(Render|Placeholder cards|Coming soon|Related:|CTA:|signature:|image:|id:)/;
const WIRE_META = /\s*\|\s*(?:hotspot|icon):\s*[\w-]+\s*$/;
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const CONFIRM_TOKEN = /\[CONFIRM(?::[^\]]*)?\]/g;

function cleanBody(body: string): string {
  let text = body.replace(HTML_COMMENT, "");
  // "Coming soon" is an editorial planning list, never live content:
  // drop the heading and everything up to the next h2 or the file end.
  const cs = text.search(/^##\s*Coming soon/m);
  if (cs !== -1) {
    const rest = text.slice(cs + 1);
    const nextH2 = rest.search(/^## /m);
    text =
      nextH2 === -1
        ? text.slice(0, cs)
        : text.slice(0, cs) + rest.slice(nextH2);
  }
  return text
    .split("\n")
    .map((l) => l.replace(WIRE_META, ""))
    .filter((l) => !DROP_LINE.test(l.trim()))
    .join("\n")
    .replace(CONFIRM_TOKEN, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const KIND_LABEL: Record<Doc["kind"], string> = {
  page: "Clinical page",
  hub: "Speciality hub",
  standard: "Clinic information",
  legal: "Policy",
  "library-index": "Library index",
  "library-post": "Patient education article",
};

function pageHeader(d: Doc): string {
  const lines = [`PAGE TYPE: ${KIND_LABEL[d.kind]}`];
  const reviewer = "reviewer" in d.data ? d.data.reviewer : undefined;
  if (reviewer && !isConfirm(reviewer)) lines.push(`Reviewed by: ${reviewer}`);
  const lastReviewed =
    "lastReviewed" in d.data ? d.data.lastReviewed : undefined;
  if (lastReviewed && !isConfirm(lastReviewed))
    lines.push(`Last reviewed: ${lastReviewed}`);
  return lines.join("\n");
}

/** One page as plain Markdown (drives the .md mirror route). */
export function pageMarkdown(d: Doc): string {
  return [
    `# ${d.data.title}`,
    ``,
    `${U}${d.data.url}`,
    ``,
    pageHeader(d),
    ``,
    cleanBody(d.body),
    ``,
  ].join("\n");
}

export function llmsFull(): string {
  const parts: string[] = [
    summary(),
    `\n## Home\n\n${U}/\n\nPAGE TYPE: Home\n`,
  ];
  for (const d of CONTENT) {
    parts.push(
      `\n## ${d.data.title}\n\n${d.data.url}\n\n${pageHeader(d)}\n\n${cleanBody(d.body)}\n`,
    );
  }
  return parts.join("\n") + CREDIT_LINE;
}
