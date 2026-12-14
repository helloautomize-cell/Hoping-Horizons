// Zod schemas for every content type.
// Loader parses eagerly: an invalid file fails the build.
// Content reloads when this module re-evaluates (dev server restart or edit).
import { z } from "zod";

const url = z
  .string()
  .regex(/^\/[^\s]*\/$/, "url must start and end with a slash");
const seoTitle = z.string().max(60, "seoTitle must be 60 characters or fewer");
const description = z
  .string()
  .max(160, "description must be 160 characters or fewer");
const hub = z.enum(["psychiatry", "pulmonology", "shared"]);
const doctor = z.enum(["pallavi", "anish", "both"]);
const status = z.enum(["live", "confirm"]).default("live");

const signature = z.object({
  module: z.string(),
  id: z.string(),
  cta: z.string().optional(),
});

const source = z.object({
  org: z.string(),
  title: z.string(),
  year: z.number().optional(),
  url: z
    .string()
    .regex(/^https:\/\//, "source urls must be https")
    .optional(),
});

const sectionKey = z.enum([
  "feel",
  "kinds",
  "signature",
  "understand",
  "practical",
  "visit",
  "help",
  "bring",
  "urgent",
  "faq",
]);

// Short social videos shown on a page (click to load, official embeds only).
// Only approved: true renders; at most 2 embeds per page. display "link"
// shows a text link instead of a player. poster is an optional
// doctor-approved image under /public (never a platform thumbnail).
const videoDate = z
  .union([z.string(), z.date()])
  .transform((v) =>
    v instanceof Date ? v.toISOString().slice(0, 10) : String(v),
  )
  .pipe(z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "uploadDate is YYYY-MM-DD"));
export const video = z.object({
  platform: z.enum(["youtube", "instagram"]),
  id: z.string().regex(/^[A-Za-z0-9_-]{6,20}$/, "video id"),
  title: z.string().max(90),
  durationSec: z.number().int().positive(),
  uploadDate: videoDate,
  approved: z.boolean(),
  display: z.enum(["embed", "link"]).default("embed"),
  poster: z.string().regex(/^\//, "poster must be a site path").optional(),
  note: z.string().optional(), // why it is held back, for the editor only
});
export type Video = z.infer<typeof video>;

// Service and condition pages (resources/content/pages/**)
export const pageFrontmatter = z.object({
  title: z.string(),
  url,
  hub,
  type: z.enum(["condition", "service"]).optional(),
  doctor: doctor.optional(),
  seoTitle,
  description,
  h1: z.string().optional(),
  eyebrow: z.string().optional(),
  alsoKnownAs: z.array(z.string()).min(2).max(8),
  quickFacts: z
    .array(z.object({ label: z.string(), value: z.string() }))
    .min(2)
    .max(4)
    .optional(),
  heroImage: z.string().optional(),
  helperCard: z
    .object({
      label: z.string().optional(),
      title: z.string().optional(),
      text: z.string().optional(),
      action: z.string().optional(),
    })
    .optional(),
  signature: signature.optional(),
  mindLungs: z
    .object({
      title: z.string(),
      text: z.string(),
      link: z.string().regex(/^\//, "mindLungs link must be internal"),
    })
    .optional(),
  order: z.array(sectionKey).optional(),
  visitImage: z.string().optional(), // key in lib/images.ts (clinic photos)
  visitImageCaption: z.string().optional(),
  helpImage: z.string().optional(), // key in lib/images.ts, shown after Help tabs
  helpImageCaption: z.string().optional(),
  helpImageConfirm: z.boolean().optional(), // appends a CONFIRM chip to the caption
  bandImage: z.string().optional(), // key in lib/images.ts, full-width band
  bandImageCaption: z.string().optional(),
  psychTeam: z.boolean().optional(), // renders the "Who you will see" block
  reviewerExtra: z.string().optional(), // appended to ReviewerBox credentials
  reviewer: z.string().optional(),
  lastReviewed: z.string().optional(),
  sources: z.array(source).min(1).max(3),
  related: z.array(z.string()).optional(),
  ctaTitle: z.string().optional(),
  videos: z
    .array(video)
    .optional()
    .refine(
      (v) =>
        (v ?? []).filter((x) => x.approved && x.display === "embed").length <=
        2,
      "at most 2 approved video embeds per page",
    ),
});
export type PageFrontmatter = z.infer<typeof pageFrontmatter>;

// Standard pages (resources/content/standard/**) and hubs
export const standardFrontmatter = z.object({
  title: z.string(),
  url,
  hub: hub.optional(),
  doctor: doctor.optional(),
  status,
  seoTitle,
  description,
  signature: signature.optional(),
  reviewer: z.string().optional(),
  lastReviewed: z.string().optional(),
  medical: z.boolean().optional(), // shows ReviewerBox + EmergencyBox
});
export type StandardFrontmatter = z.infer<typeof standardFrontmatter>;

export const legalFrontmatter = z.object({
  title: z.string(),
  url,
  seoTitle,
  description,
  lastUpdated: z.string().optional(),
});
export type LegalFrontmatter = z.infer<typeof legalFrontmatter>;

// section: "answers" (resources/content/answers) or "guides"
// (resources/content/patient-guides) puts a file in that section instead of
// the Health library; all three share the library templates.
const librarySection = z.enum(["answers", "guides"]).optional();

export const libraryIndexFrontmatter = z.object({
  title: z.string(),
  url,
  section: librarySection,
  seoTitle,
  description,
});
export type LibraryIndexFrontmatter = z.infer<typeof libraryIndexFrontmatter>;

const dateish = z
  .union([z.string(), z.date()])
  .transform((v) =>
    v instanceof Date ? v.toISOString().slice(0, 10) : String(v),
  );

export const libraryPostFrontmatter = z.object({
  title: z.string(),
  url,
  section: librarySection,
  category: z.enum(["Mind", "Lungs", "Both"]),
  topic: z.string().optional(), // finer eyebrow label (Answers, Guides)
  icon: z.string().optional(), // FeelIcon key shown instead of an image
  author: z.string(),
  reviewer: z.string(),
  datePublished: dateish,
  dateModified: z.union([z.string(), z.date()]).optional(),
  readingTime: z.string().optional(),
  seoTitle,
  description,
  redirectFrom: z.string().optional(),
});
export type LibraryPostFrontmatter = z.infer<typeof libraryPostFrontmatter>;
