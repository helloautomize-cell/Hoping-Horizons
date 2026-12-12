// Text-page block parser. Turns the authored markdown in
// resources/content/{standard,legal,health-library}/** into typed blocks so
// templates can map real components (Steps, Faq, SelfCheck, EmergencyBox,
// RelatedLinks, CtaBand) onto the content authoring conventions:
//   ## Questions           -> h2 followed by a faq block (### Q + answer)
//   1. **Title.** body     -> steps block
//   - **time:** body       -> timeline block (all items time-lead)
//   scored questions       -> selfcheck block (Fagerström-style quiz + bands)
//   | a | b | tables       -> table block
//   ## When to get help now -> emergency block (EmergencyBox)
//   Reviewed by / Related: / CTA: / trailing "Book ... · Call ..." -> meta

export type TBlock =
  | { t: "h1"; text: string }
  | { t: "h2"; id: string; text: string }
  | { t: "h3"; id: string; text: string }
  | { t: "p"; text: string }
  | { t: "ul"; items: string[] }
  | { t: "ol"; items: string[] }
  | { t: "timeline"; items: { lead: string; body: string }[] }
  | { t: "faq"; items: { q: string; a: string }[] }
  | {
      t: "selfcheck";
      lede: string;
      questions: {
        text: string;
        options: { label: string; score: number }[];
      }[];
      bands: { min: number; title: string; body: string; cta: boolean }[];
      note: string;
    }
  | { t: "table"; cols: string[]; rows: string[][] }
  | { t: "emergency"; items: string[] }
  | {
      t: "meta";
      name: "reviewed" | "related" | "cta" | "ctaLine";
      text: string;
    };

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[*_]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** "2025-05-13" -> "13 May 2025" (en-IN, no leading zero games). */
export function fmtDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const META_SKIP =
  /^(Groups \(jump links|Filter chips:|Card format:|\(Show as|\(Render|Placeholder cards)/;
const isHeading = (l: string) => /^#{1,6}\s/.test(l);
const isQ3 = (l: string) => /^###\s/.test(l);
const isBullet = (l: string) => /^-\s/.test(l);
const isNum = (l: string) => /^\d+\.\s/.test(l);
const isTableRow = (l: string) => /^\|.*\|\s*$/.test(l);
const isTableSep = (l: string) =>
  /^\|[\s:-]+\|/.test(l) && /^[\s|:-]+$/.test(l);
const SCORED_OPT = /\((\d+)\)\s*(?:·|$)/; // "... (3) ·" scored answer option
// "**20 minutes:** body" — only time-like leads become a timeline, so
// "**Address:** ..."-style key bullets stay ordinary lists.
const TIME_LEAD =
  /^\*\*([^*]*\b(?:minute|hour|day|week|month|year)s?\b[^*]*):\*\*\s*(.+)$/i;
const BOLD_LEAD = /^\*\*([^*]+)\*\*\.?\s*(.*)$/; // "**Title.** body"

/** Parse "Question? Opt (3) · Opt (2) ..." into question + scored options. */
function parseScored(item: string) {
  const m = item.match(/^(.*?\?)\s+(.+)$/);
  if (!m) return null;
  const options = m[2]
    .split("·")
    .map((o) => o.trim())
    .map((o) => {
      const s = o.match(/^(.*?)\s*\((\d+)\)$/);
      return s ? { label: s[1], score: Number(s[2]) } : null;
    });
  if (options.some((o) => o === null)) return null;
  return { text: m[1], options: options as { label: string; score: number }[] };
}

/** "- 0 to 2: Low dependence. Quitting with a plan..." -> band. */
function parseBand(item: string) {
  const m = item.match(/^(\d+)\s+to\s+(\d+):\s*(.+)$/);
  if (!m) return null;
  const body = m[3];
  const cta = /\(Book\)\s*$/.test(body);
  const clean = body.replace(/\s*\(Book\)\s*$/, "");
  const t = clean.match(/^([^.]+\.)\s*(.*)$/);
  return {
    min: Number(m[1]),
    title: t ? t[1] : clean,
    body: t ? t[2] : "",
    cta,
  };
}

// opts.h3: "### " outside a "## Questions" section is a real sub-heading
// (h3 block) instead of a FAQ item. Off by default so existing pages keep
// their FAQ-everywhere behaviour.
export function parseTextBlocks(
  body: string,
  opts: { h3?: boolean } = {},
): TBlock[] {
  const lines = body.split("\n").map((l) => l.trim());
  const blocks: TBlock[] = [];
  let inQuestions = false;
  let faq: { q: string; a: string }[] | null = null;
  let skipSection = false;

  const flushFaq = () => {
    if (faq?.length) blocks.push({ t: "faq", items: faq });
    faq = null;
  };

  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l) {
      i++;
      continue;
    }
    if (l === "---") {
      flushFaq();
      i++;
      continue;
    }
    if (/^##\s/.test(l)) {
      flushFaq();
      const title = l.slice(3).trim();
      if (/^Coming soon$/i.test(title)) {
        skipSection = true;
        i++;
        continue;
      }
      skipSection = false;
      if (title === "When to get help now") {
        i++;
        const items: string[] = [];
        while (i < lines.length && (!lines[i] || isBullet(lines[i]))) {
          if (lines[i]) items.push(lines[i].slice(2).trim());
          i++;
        }
        blocks.push({ t: "emergency", items });
        continue;
      }
      inQuestions = /^questions$/i.test(title);
      blocks.push({ t: "h2", id: slugify(title), text: title });
      i++;
      continue;
    }
    if (skipSection) {
      i++;
      continue;
    }
    if (/^#\s/.test(l)) {
      flushFaq();
      blocks.push({ t: "h1", text: l.slice(2).trim() });
      i++;
      continue;
    }
    if (isQ3(l) && opts.h3 && !inQuestions) {
      flushFaq();
      const text = l.slice(4).trim();
      blocks.push({ t: "h3", id: slugify(text), text });
      i++;
      continue;
    }
    if (isQ3(l)) {
      if (!faq) faq = [];
      const q = l.slice(4).trim();
      i++;
      const parts: string[] = [];
      while (
        i < lines.length &&
        lines[i] !== "---" &&
        !isHeading(lines[i]) &&
        !/^(Reviewed by|Written and medically reviewed by|Related:|CTA:)\s/.test(
          lines[i],
        ) &&
        !/^Book\b.*·\s*Call\b/.test(lines[i])
      ) {
        if (lines[i]) parts.push(lines[i]);
        i++;
      }
      faq.push({ q, a: parts.join("\n\n") });
      continue;
    }
    flushFaq();
    if (META_SKIP.test(l)) {
      i++;
      continue;
    }
    if (/^(Reviewed by|Written and medically reviewed by)\s/.test(l)) {
      blocks.push({ t: "meta", name: "reviewed", text: l });
      i++;
      continue;
    }
    if (/^Related:\s/.test(l)) {
      blocks.push({ t: "meta", name: "related", text: l.slice(8).trim() });
      i++;
      continue;
    }
    if (/^CTA:\s/.test(l)) {
      blocks.push({ t: "meta", name: "cta", text: l.slice(4).trim() });
      i++;
      continue;
    }
    if (/^Book\b.*·\s*Call\b/.test(l)) {
      blocks.push({ t: "meta", name: "ctaLine", text: l });
      i++;
      continue;
    }
    if (isTableRow(l)) {
      const rows: string[][] = [];
      while (i < lines.length && isTableRow(lines[i])) {
        if (!isTableSep(lines[i])) {
          rows.push(
            lines[i]
              .replace(/^\||\|$/g, "")
              .split("|")
              .map((c) => c.trim()),
          );
        }
        i++;
      }
      const [cols, ...rest] = rows;
      blocks.push({ t: "table", cols: cols ?? [], rows: rest });
      continue;
    }
    if (isNum(l)) {
      const run: string[] = [];
      while (i < lines.length && isNum(lines[i])) {
        run.push(lines[i].replace(/^\d+\.\s*/, "").trim());
        i++;
      }
      if (run.length && run.every((r) => SCORED_OPT.test(r))) {
        // Self-check: scored options + a Results: band list + a note.
        const questions = run.map(parseScored);
        const bands: {
          min: number;
          title: string;
          body: string;
          cta: boolean;
        }[] = [];
        let note = "";
        // skip blank, expect "Results:" then "- X to Y:" lines then a note line
        while (i < lines.length && !lines[i]) i++;
        if (lines[i] === "Results:") {
          i++;
          while (i < lines.length && (!lines[i] || isBullet(lines[i]))) {
            if (lines[i]) {
              const b = parseBand(lines[i].slice(2).trim());
              if (b) bands.push(b);
            }
            i++;
          }
          while (i < lines.length && !lines[i]) i++;
          if (i < lines.length && !isHeading(lines[i])) {
            note = lines[i];
            i++;
          }
        }
        // The paragraph before the questions is the check's lede.
        const last = blocks[blocks.length - 1];
        const lede =
          last?.t === "p" ? (blocks.pop() as { text: string }).text : "";
        if (questions.every(Boolean)) {
          blocks.push({
            t: "selfcheck",
            lede,
            questions: questions as {
              text: string;
              options: { label: string; score: number }[];
            }[],
            bands,
            note,
          });
        } else {
          blocks.push({ t: "ol", items: run });
        }
      } else {
        blocks.push({ t: "ol", items: run });
      }
      continue;
    }
    if (isBullet(l)) {
      const items: string[] = [];
      while (i < lines.length && isBullet(lines[i])) {
        items.push(lines[i].slice(2).trim());
        i++;
      }
      const leads = items.map((it) => it.match(TIME_LEAD));
      if (items.length > 1 && leads.every(Boolean)) {
        blocks.push({
          t: "timeline",
          items: leads.map((m) => ({ lead: m![1], body: m![2] })),
        });
      } else {
        blocks.push({ t: "ul", items });
      }
      continue;
    }
    // paragraph: each non-empty line is its own paragraph in these files
    blocks.push({ t: "p", text: l });
    i++;
  }
  flushFaq();
  return blocks;
}

/** Split a step item "**Title.** rest" into title/body; no bold -> whole is body. */
export function stepParts(item: string): { title?: string; body: string } {
  const m = item.match(BOLD_LEAD);
  if (!m) return { body: item };
  const title = /[.:]\s*$/.test(m[1]) ? m[1] : `${m[1]}.`;
  return { title, body: m[2] };
}
