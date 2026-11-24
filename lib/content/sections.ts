// Parses the "## Answer / ## Feel / ..." body structure of service+condition
// pages into typed data (schema v2). Authored `order:` frontmatter picks the
// section sequence; the file's own section order must match it.

export type Item = { title: string; text: string; meta?: string; icon?: string };
export type Tab = {
  label: string;
  text: string;
  bullets: string[];
  image?: string;
};
export type FaqItem = { q: string; a: string };
export type SectionHead = { kicker?: string; h2: string; lede?: string };
export type UnderstandBlock = { q: string; paras: string[] };

export const SECTION_KEYS = [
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
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];
const SECTION_SET = new Set<string>(SECTION_KEYS);

const DEFAULT_ORDER: Record<"condition" | "service", SectionKey[]> = {
  condition: [
    "feel",
    "kinds",
    "understand",
    "signature",
    "visit",
    "help",
    "bring",
    "urgent",
    "faq",
  ],
  service: [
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
  ],
};

// Feel-row icon keys (feel-icons.md): 14 body areas + 21 everyday symbols.
export const FEEL_ICON_KEYS = [
  "head",
  "heart",
  "lungs",
  "chest",
  "throat",
  "stomach",
  "shoulders",
  "hands",
  "legs",
  "ankles",
  "nose",
  "eye",
  "ear",
  "skin",
  "moon",
  "cloud",
  "bolt",
  "alert",
  "calendar",
  "clock",
  "people",
  "drop",
  "thermometer",
  "loop",
  "speech",
  "spark",
  "shield",
  "scale",
  "home",
  "briefcase",
  "book",
  "pill",
  "smoke",
  "coin",
  "baby",
] as const;
export const FEEL_ICONS = new Set<string>(FEEL_ICON_KEYS);

export type PageSections = {
  answer: string;
  order: SectionKey[]; // resolved render order (present sections only)
  feel: { head: SectionHead; items: Item[] };
  kinds: {
    head: SectionHead;
    items: Item[];
    feature?: { title: string; text: string; link?: string };
  };
  signature: {
    head: SectionHead;
    lede?: string;
    lines: { kind: string; fields: string[] }[];
    items: Item[];
  };
  understand: { head: SectionHead; blocks: UnderstandBlock[]; pull?: string };
  practical: { head: SectionHead; items: Item[] };
  visit: { head: SectionHead; steps: Item[] };
  help: { head: SectionHead; tabs: Tab[] };
  bring: { items: Item[] };
  urgent: { bullets: string[] };
  faq: { items: FaqItem[] };
};

function fail(file: string | undefined, msg: string): never {
  throw new Error(file ? `${file}: ${msg}` : msg);
}

function splitSections(
  body: string,
  file?: string,
): { map: Map<string, string>; names: string[] } {
  const map = new Map<string, string>();
  const names: string[] = [];
  let cur: string | null = null;
  let buf: string[] = [];
  for (const line of body.split(/\r?\n/)) {
    const m = line.match(/^## ([A-Za-z]+)\s*$/);
    if (m) {
      if (cur !== null) map.set(cur, buf.join("\n"));
      cur = m[1].toLowerCase();
      if (!SECTION_SET.has(cur) && cur !== "answer")
        fail(file, `unknown section "## ${m[1]}"`);
      names.push(cur);
      buf = [];
    } else {
      buf.push(line);
    }
  }
  if (cur !== null) map.set(cur, buf.join("\n"));
  return { map, names };
}

const isContentStart = (t: string) =>
  t.startsWith("- ") || t.startsWith("###") || t.startsWith(">");

// First content line of a section: "Kicker text | The *H2* text" -> head.
// The optional lede is the single line directly under it.
function parseHead(text: string): { head: SectionHead; rest: string[] } {
  const lines = text.split(/\r?\n/);
  let headIdx = -1;
  let ledeIdx = -1;
  for (let j = 0; j < lines.length; j++) {
    const t = lines[j].trim();
    if (!t) continue;
    if (headIdx === -1) {
      if (!isContentStart(t)) headIdx = j;
      else break; // first content line is a row/subheading/pull -> no head line
      continue;
    }
    if (!isContentStart(t)) ledeIdx = j;
    break;
  }
  const head: SectionHead = { h2: "" };
  if (headIdx !== -1) {
    const parts = lines[headIdx].split("|").map((s) => s.trim());
    if (parts.length > 1) {
      head.kicker = parts[0];
      head.h2 = parts.slice(1).join(" | ");
    } else {
      head.h2 = parts[0];
    }
  }
  if (ledeIdx !== -1) head.lede = lines[ledeIdx].trim();
  const rest = lines.slice(ledeIdx !== -1 ? ledeIdx + 1 : (headIdx !== -1 ? headIdx + 1 : 0));
  return { head, rest };
}

// "- **Title**: text | meta". A trailing "| icon: key" lands on item.icon;
// other meta (time chips, hotspot keys) stays on item.meta.
function parseItems(lines: string[]): Item[] {
  const items: Item[] = [];
  for (const raw of lines) {
    const l = raw.trim();
    if (!l.startsWith("- ")) continue;
    const body = l.slice(2);
    const m = body.match(/^\*\*(.+?)\*\*:\s*(.*)$/);
    if (m) {
      const [text, meta] = splitMeta(m[2]);
      const icon = meta?.match(/^icon:\s*([\w-]+)$/)?.[1];
      items.push({
        title: m[1],
        text: text.trim(),
        meta: icon ? undefined : meta,
        icon,
      });
    }
  }
  return items;
}

function splitMeta(s: string): [string, string | undefined] {
  const i = s.lastIndexOf("|");
  if (i === -1) return [s, undefined];
  return [s.slice(0, i), s.slice(i + 1).trim()];
}

function parseKindsFeature(lines: string[]) {
  for (const raw of lines) {
    const l = raw.trim();
    if (l.startsWith("- Feature:")) {
      const parts = l
        .slice(10)
        .split("|")
        .map((s) => s.trim());
      return { title: parts[0] ?? "", text: parts[1] ?? "", link: parts[2] };
    }
  }
  return undefined;
}

// "- Kind: field | field | field" (non-bold) generic config lines.
// Kind may hold digits and % ("Band 0 to 2:", "Band 85% and above:").
function parseConfigLines(lines: string[]) {
  const out: { kind: string; fields: string[] }[] = [];
  for (const raw of lines) {
    const l = raw.trim();
    if (!l.startsWith("- ")) continue;
    const body = l.slice(2);
    const m = body.match(/^([A-Za-z][^:|]*?):\s*(.*)$/);
    if (!m) continue;
    out.push({
      kind: m[1].trim(),
      fields: m[2].split("|").map((s) => s.trim()),
    });
  }
  return out;
}

// Understand: "### Question" blocks of prose + an optional "> pull fact".
function parseUnderstand(text: string) {
  const { head, rest } = parseHead(text);
  const blocks: UnderstandBlock[] = [];
  let pull: string | undefined;
  let cur: UnderstandBlock | null = null;
  let para: string[] = [];
  const flushPara = () => {
    if (cur && para.length) cur.paras.push(para.join(" "));
    para = [];
  };
  for (const raw of rest) {
    const l = raw.trim();
    if (l.startsWith("### ")) {
      flushPara();
      cur = { q: l.slice(4).trim(), paras: [] };
      blocks.push(cur);
    } else if (l.startsWith(">")) {
      flushPara();
      const t = l.slice(1).trim();
      pull = pull ? `${pull} ${t}` : t;
    } else if (!l) {
      flushPara();
    } else if (cur) {
      para.push(l);
    }
  }
  flushPara();
  return { head, blocks, pull };
}

function parseTabs(lines: string[]): Tab[] {
  const tabs: Tab[] = [];
  let cur: Tab | null = null;
  for (const raw of lines) {
    const l = raw.trim();
    if (l.startsWith("### ")) {
      if (cur) tabs.push(cur);
      cur = { label: l.slice(4), text: "", bullets: [] };
    } else if (cur) {
      if (l.startsWith("- ")) cur.bullets.push(l.slice(2));
      else if (l.startsWith("image:")) cur.image = l.slice(6).trim();
      else if (l) cur.text = cur.text ? `${cur.text} ${l}` : l;
    }
  }
  if (cur) tabs.push(cur);
  return tabs;
}

function parseFaq(lines: string[]): FaqItem[] {
  const items: FaqItem[] = [];
  let cur: FaqItem | null = null;
  for (const raw of lines) {
    const l = raw.trim();
    if (l.startsWith("### ")) {
      if (cur) items.push(cur);
      cur = { q: l.slice(4), a: "" };
    } else if (cur && l) {
      cur.a = cur.a ? `${cur.a} ${l}` : l;
    }
  }
  if (cur) items.push(cur);
  return items;
}

export function parsePageSections(
  body: string,
  opts?: {
    order?: SectionKey[];
    type?: "condition" | "service";
    file?: string;
  },
): PageSections {
  const { map: sec, names } = splitSections(body, opts?.file);
  const present = names.filter((n): n is SectionKey => n !== "answer");

  // Authored order must list exactly the file's sections, in the file's order.
  let order: SectionKey[];
  if (opts?.order?.length) {
    if (
      opts.order.length !== present.length ||
      opts.order.some((k, i) => k !== present[i])
    ) {
      fail(
        opts.file,
        `frontmatter order [${opts.order.join(", ")}] does not match the ` +
          `file's section order [${present.join(", ")}]`,
      );
    }
    order = [...opts.order];
  } else {
    order = DEFAULT_ORDER[opts?.type ?? "condition"].filter((k) =>
      present.includes(k),
    );
  }
  // urgent and faq always come last, in that order.
  const tail = order.filter((k) => k === "urgent" || k === "faq");
  if (
    tail.length &&
    order.slice(order.length - tail.length).join(",") !== tail.join(",")
  ) {
    fail(opts?.file, "urgent and faq must be the last two sections");
  }

  const { head: feelHead, rest: feelRest } = parseHead(sec.get("feel") ?? "");
  const { head: kindsHead, rest: kindsRest } = parseHead(
    sec.get("kinds") ?? "",
  );
  const { head: sigHead, rest: sigRest } = parseHead(
    sec.get("signature") ?? "",
  );
  const { head: visitHead, rest: visitRest } = parseHead(
    sec.get("visit") ?? "",
  );
  const { head: helpHead, rest: helpRest } = parseHead(sec.get("help") ?? "");
  const { head: practicalHead, rest: practicalRest } = parseHead(
    sec.get("practical") ?? "",
  );
  const bringItems = parseItems((sec.get("bring") ?? "").split(/\r?\n/));
  const urgentLines = (sec.get("urgent") ?? "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.startsWith("- "))
    .map((l) => l.slice(2));

  return {
    answer: (sec.get("answer") ?? "")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .join(" "),
    order,
    feel: { head: feelHead, items: parseItems(feelRest) },
    kinds: {
      head: kindsHead,
      items: parseItems(kindsRest),
      feature: parseKindsFeature(kindsRest),
    },
    signature: {
      head: sigHead,
      lines: parseConfigLines(sigRest),
      items: parseItems(sigRest),
    },
    understand: parseUnderstand(sec.get("understand") ?? ""),
    practical: { head: practicalHead, items: parseItems(practicalRest) },
    visit: {
      head: visitHead,
      steps: visitRest
        .map((l) => l.trim())
        .filter((l) => l.startsWith("- "))
        .map((l) => {
          const body = l.slice(2);
          const m = body.match(/^\*\*(.+?)\*\*:\s*(.*)$/);
          if (!m) return { title: "", text: body };
          const [text, meta] = splitMeta(m[2]);
          return { title: m[1], text: text.trim(), meta };
        }),
    },
    help: { head: helpHead, tabs: parseTabs(helpRest) },
    bring: { items: bringItems },
    urgent: { bullets: urgentLines },
    faq: { items: parseFaq((sec.get("faq") ?? "").split(/\r?\n/)) },
  };
}

// ---------------------------------------------------------------------------
// Build-time checks (fail the build with the file name). Word counts and copy
// rules are the content checker's job; these are structural invariants.

const LINK_RE = /\[([^\]]+)\]\((\/[^)\s]+)\)/g;
const ACCENT_RE = /\*[^*\n]+\*/g;

type FrontmatterLike = {
  url: string;
  type?: "condition" | "service";
  h1?: string;
  eyebrow?: string;
  ctaTitle?: string;
  heroImage?: string;
  quickFacts?: { label: string; value: string }[];
  signature?: { cta?: string };
  mindLungs?: { link: string };
};

export function validatePageDoc(
  file: string,
  d: FrontmatterLike,
  s: PageSections,
  allowedLinks: Set<string>,
): void {
  const err = (msg: string) => fail(file, msg);

  // Kickers: at most 3 per page, never on adjacent rendered sections.
  const kicked = s.order.filter(
    (k) => (s[k] as { head?: SectionHead }).head?.kicker,
  );
  if (kicked.length > 3)
    err(`too many kickers (${kicked.length}, max 3): ${kicked.join(", ")}`);
  for (let i = 1; i < s.order.length; i++) {
    const a = (s[s.order[i - 1]] as { head?: SectionHead }).head?.kicker;
    const b = (s[s.order[i]] as { head?: SectionHead }).head?.kicker;
    if (a && b)
      err(`kickers on adjacent sections ${s.order[i - 1]} and ${s.order[i]}`);
  }

  // Serif accents: at most 3 across h1, H2s and ctaTitle.
  const accented = [
    d.h1,
    d.ctaTitle,
    ...s.order.map((k) => (s[k] as { head?: SectionHead }).head?.h2),
  ]
    .filter((x): x is string => Boolean(x))
    .reduce((n, x) => n + (x.match(ACCENT_RE)?.length ?? 0), 0);
  if (accented > 3) err(`too many serif accents (${accented}, max 3)`);

  // Feel rows: every row carries a known icon key.
  for (const it of s.feel.items) {
    if (!it.icon) err(`feel row "${it.title}" is missing "| icon: key"`);
    else if (!FEEL_ICONS.has(it.icon))
      err(`feel row "${it.title}" uses unknown icon "${it.icon}"`);
  }

  // Help tabs: never the page's own hero image, never the same image twice.
  const seen = new Set<string>();
  for (const t of s.help.tabs) {
    if (!t.image) continue;
    if (t.image === d.heroImage)
      err(`help tab "${t.label}" reuses the page hero image`);
    if (seen.has(t.image)) err(`help image "${t.image}" used twice`);
    seen.add(t.image);
  }

  // Links: internal only, allowed targets, no self-link, each target once.
  const body = collectText(s);
  const counts = new Map<string, number>();
  for (const m of body.matchAll(LINK_RE)) {
    const target = m[2];
    if (target === d.url) err(`link to the page itself: ${target}`);
    if (!allowedLinks.has(target)) err(`link target not allowed: ${target}`);
    counts.set(target, (counts.get(target) ?? 0) + 1);
  }
  for (const [t, n] of counts) if (n > 1) err(`link target used ${n}x: ${t}`);
  if (d.mindLungs && !allowedLinks.has(d.mindLungs.link))
    err(`mindLungs link not allowed: ${d.mindLungs.link}`);

  // No links where links are banned: headings, quick facts, ctas.
  for (const field of [
    d.h1,
    d.eyebrow,
    d.ctaTitle,
    d.signature?.cta,
    ...(d.quickFacts ?? []).flatMap((f) => [f.label, f.value]),
    ...s.order.flatMap((k) => {
      const h = (s[k] as { head?: SectionHead }).head;
      return [h?.kicker, h?.h2];
    }),
  ]) {
    if (field && LINK_RE.test(field))
      err(`link in a place where links are not allowed: "${field}"`);
  }
}

// All link-bearing body text, for the link checks.
function collectText(s: PageSections): string {
  return [
    s.answer,
    ...s.feel.items.flatMap((i) => [i.title, i.text]),
    ...s.kinds.items.flatMap((i) => [i.title, i.text]),
    ...s.understand.blocks.flatMap((b) => [b.q, ...b.paras]),
    s.understand.pull ?? "",
    ...s.practical.items.flatMap((i) => [i.title, i.text]),
    ...s.visit.steps.flatMap((i) => [i.title, i.text]),
    ...s.help.tabs.flatMap((t) => [t.label, t.text, ...t.bullets]),
    ...s.bring.items.flatMap((i) => [i.title, i.text]),
    ...s.faq.items.flatMap((f) => [f.q, f.a]),
  ].join("\n");
}
