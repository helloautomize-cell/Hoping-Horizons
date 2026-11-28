// Launch gate (TypeScript, runs on Node >=22.18 built-in type stripping).
// Exits 1 while anything is unresolved:
//   - [CONFIRM]/[CONFIRM: ...] markers in resources/content/**/*.md (file:line)
//   - em/en dashes in rendered text (content files, app/, components/, lib/)
//   - banned words in rendered text (same scope)
//   - siteConfig values equal to "CONFIRM" (file:line)
//   - content/pages structural rules, matching the project content checks
//   - JSON-LD cleanliness on the prerendered service/condition pages: no
//     [CONFIRM], markdown syntax, or em/en dashes inside ld+json strings
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "resources/content");
const PAGES_ROOT = path.join(CONTENT_DIR, "pages");
const CODE_DIRS = ["app", "components", "lib"].map((d) => path.join(ROOT, d));
const NEXT_APP = path.join(ROOT, ".next", "server", "app");

const BANNED = [
  /\bbest\b/i,
  /\bcure\b/i,
  /no\.?\s*1\b/i,
  /\bguaranteed\b/i,
  /\bleading\b/i,
  /\bworld-?class\b/i,
  /\bpermanent\b/i,
  // "100%" only counts as a claim when a letter sits adjacent
  // ("100% cure"); standalone metrics/readouts ("Airway opening >100%<")
  // are not claims.
  /[a-z]\s*100\s*%|100\s*%\s*[a-z]/i,
];
const DASH = /[—–]/;
const CONFIRM_MARK = /\[CONFIRM(?::[^\]]*)?\]/;
// Proper-noun / quoted-source false positives, not marketing claims:
//   "leading cause"/"best possible" mirror the content validator's exclusions
//   (epidemiology phrasing and the NICE NG5 guideline title);
//   "Leading for Innovation in Healthcare" is a literal award name in
//   doc-data.tsx.
const BANNED_ALLOW =
  /leading cause|best possible|Leading for Innovation in Healthcare/i;

function* walk(dir: string, exts: string[]): Generator<string> {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) {
      if (name === "node_modules" || name.startsWith(".")) continue;
      yield* walk(p, exts);
    } else if (exts.includes(path.extname(name))) {
      yield p;
    }
  }
}

const rel = (p: string) => path.relative(ROOT, p);

type Findings = Record<"confirm" | "dashes" | "banned" | "config", string[]>;
const findings: Findings = { confirm: [], dashes: [], banned: [], config: [] };

// 1. CONFIRM markers in content files.
for (const file of walk(CONTENT_DIR, [".md"])) {
  fs.readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((line, i) => {
      const m = line.match(CONFIRM_MARK);
      if (m) findings.confirm.push(`${rel(file)}:${i + 1}  ${m[0]}`);
    });
}

// Rendered text = content markdown plus string-bearing code (.ts/.tsx),
// with comments stripped so // and {/* */} remarks are not scanned. CSS is
// excluded: it never renders as text and "100%" etc are layout values.
function stripComments(src: string) {
  // line comments then block comments (covers JSX {/* ... */} too), then
  // style={{...}} attribute values: layout numbers, not rendered text.
  return src
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\/\/[^\n]*/g, "")
    .replace(/style=\{\{[^}]*\}\}/g, " ");
}

for (const file of walk(CONTENT_DIR, [".md"])) {
  fs.readFileSync(file, "utf8")
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (DASH.test(line))
        findings.dashes.push(`${rel(file)}:${i + 1}  ${line.trim()}`);
      if (!BANNED_ALLOW.test(line)) {
        const hit = BANNED.find((re) => re.test(line));
        if (hit) findings.banned.push(`${rel(file)}:${i + 1}  ${line.trim()}`);
      }
    });
}
for (const file of CODE_DIRS.flatMap((d) => [...walk(d, [".ts", ".tsx"])])) {
  stripComments(fs.readFileSync(file, "utf8"))
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (DASH.test(line))
        findings.dashes.push(`${rel(file)}:${i + 1}  ${line.trim()}`);
      if (!BANNED_ALLOW.test(line)) {
        const hit = BANNED.find((re) => re.test(line));
        if (hit) findings.banned.push(`${rel(file)}:${i + 1}  ${line.trim()}`);
      }
    });
}

// 4. siteConfig values equal to "CONFIRM".
const cfgPath = path.join(ROOT, "lib/site-config.ts");
if (fs.existsSync(cfgPath)) {
  fs.readFileSync(cfgPath, "utf8")
    .split(/\r?\n/)
    .forEach((line, i) => {
      if (/:\s*"CONFIRM"/.test(line))
        findings.config.push(`lib/site-config.ts:${i + 1}  ${line.trim()}`);
    });
}

/* ------------------------------------------------------------------
   content/pages structural checks — TypeScript port of the project
   content validator (keep behaviour identical).
------------------------------------------------------------------- */
const HERO_MAP: Record<string, string> = {
  addiction: "hero-addiction",
  adhd: "hero-adhd",
  autism: "hero-autism",
  "bipolar-disorder": "hero-bipolar-disorder",
  "child-and-adolescent": "hero-child-and-adolescent",
  insomnia: "hero-insomnia",
  ocd: "hero-ocd",
  psychosis: "hero-psychosis",
  "stress-and-burnout": "hero-stress-and-burnout",
  "therapy-and-counselling": "hero-therapy-and-counselling",
  "trauma-and-ptsd": "hero-trauma-and-ptsd",
  "womens-mental-health": "hero-womens-mental-health",
  allergies: "hero-allergies",
  "breathing-tests": "hero-breathing-tests",
  "chest-infections": "hero-chest-infections",
  "chronic-cough": "hero-chronic-cough",
  copd: "hero-copd",
  "pleural-effusion": "hero-pleural-effusion",
  procedures: "hero-procedures",
  "sleep-study": "hero-sleep-study",
  tuberculosis: "hero-tuberculosis",
  "psychiatric-assessment": "p-conv",
  "medication-review": "p-read",
  anxiety: "b-breathe",
  depression: "b-after",
  asthma: "a-inhaler",
  "inhaler-and-medicine-review": "b-spacer",
  "lung-assessment": "a-steth",
  "interstitial-lung-disease": "a-xray",
  "sleep-apnoea": "b-sleep",
};
const IMGS = new Set(
  "a-desk a-inhaler a-plan a-steth a-xray p-conv p-online p-read p-talk b-after b-blood b-breathe b-call b-desk b-journal b-sleep b-spacer b-steth t-duo t-talk t-door consultation-room psychotherapy-room mother-child-space-square".split(
    " ",
  ),
);
const BANNED_CONTENT = new RegExp(
  "\\b(best|cure[sd]?|curing|No\\. ?1|guarantee[sd]?|leading|world-class|permanent(ly)?|100%|journey|renowned|prestigious|state-of-the-art)\\b",
  "i",
);
const ICON_KEYS = new Set(
  "head heart lungs chest throat stomach shoulders hands legs ankles nose eye ear skin moon cloud bolt alert calendar clock people drop thermometer loop speech spark shield scale home briefcase book pill smoke coin baby".split(
    " ",
  ),
);

type PageRow = {
  hub: string;
  slug: string;
  core: number;
  total: number;
  links: number;
  faqs: number;
  confirms: number;
  kickers: number;
  accents: number;
};
const contentErrors: string[] = [];
const contentRows: PageRow[] = [];
const iconUse = new Map<string, number>();

const pageFiles: { file: string; hub: string; slug: string }[] = [];
for (const hub of ["psychiatry", "pulmonology"]) {
  const dir = path.join(PAGES_ROOT, hub);
  if (!fs.existsSync(dir)) continue;
  for (const f of fs.readdirSync(dir).sort()) {
    if (f.endsWith(".md"))
      pageFiles.push({
        file: path.join(dir, f),
        hub,
        slug: f.slice(0, -3),
      });
  }
}
// Keep the content validator's ordering: psychiatry/*.md then pulmonology/*.md.

const slugs = new Set(pageFiles.map((p) => p.slug));
const EXTRA_ROUTES = new Set(["/mind-and-lungs/", "/quit-smoking/"]);
const routes = new Set([
  ...pageFiles.map((p) => `/${p.hub}/${p.slug}/`),
  ...EXTRA_ROUTES,
]);

for (const { file, hub: hubName, slug } of pageFiles) {
  const s = fs.readFileSync(file, "utf8");
  const E: string[] = [];
  if (/[–—]/.test(s)) E.push("en/em dash");
  if (/\S[ \t]-[ \t]/.test(s)) E.push("spaced hyphen");
  const parts = s.split("---");
  const fm = parts[1] ?? "";
  const body = parts.slice(2).join("---");
  const bannedHits = [...s.matchAll(new RegExp(BANNED_CONTENT, "gi"))].filter(
    (x) =>
      !/^(leading cause|best possible)/i.test(s.slice(x.index, x.index + 13)),
  );
  if (bannedHits.length)
    E.push("banned:" + [...new Set(bannedHits.map((x) => x[0]))].join(","));
  for (const k of [
    "alsoKnownAs",
    "sources",
    "heroImage",
    "reviewer",
    "related",
    "ctaTitle",
    "h1",
  ]) {
    if (!fm.includes(k + ":")) E.push("missing " + k);
  }
  for (const k of ["status:", "icon:", "secondary:"]) {
    if (new RegExp("^" + k, "m").test(fm)) E.push("dead field " + k);
  }
  const hero = (fm.match(/^heroImage: (\S+)/m) ?? [])[1];
  if (HERO_MAP[slug] !== hero) E.push(`hero ${hero}!=${HERO_MAP[slug]}`);
  const qf = fm.match(/^  - \{ label/gm)?.length ?? 0;
  if (!(2 <= qf && qf <= 4)) E.push(`quickFacts ${qf}`);
  const secs = body
    .split(/^## /m)
    .slice(1)
    .map((x) => {
      const i = x.indexOf("\n");
      return [x.slice(0, i).trim(), x.slice(i + 1)] as const;
    });
  const S = new Map(secs);
  const names = secs.map(([n]) => n);
  const order = fm.match(/^order: \[(.*)\]/m);
  if (order) {
    const o = order[1].split(",").map((x) => x.trim());
    const want = names
      .filter((n) => n !== "Answer")
      .map((n) => n.toLowerCase());
    if (JSON.stringify(o) !== JSON.stringify(want))
      E.push(`order mismatch ${JSON.stringify(o)} vs ${JSON.stringify(want)}`);
  }
  // headings
  const accentRe = /(?<!\*)\*[^*]+\*(?!\*)/g;
  let acc =
    (fm.match(/^h1: (.*)$/m)?.[1].match(accentRe)?.length ?? 0) +
    (fm.match(/^ctaTitle: (.*)$/m)?.[1].match(accentRe)?.length ?? 0);
  const kick: string[] = [];
  for (const n of names) {
    if (n === "Answer" || n === "Urgent" || n === "FAQ") continue;
    const first = (S.get(n) ?? "").trim().split("\n", 1)[0];
    if (first.startsWith("- ") || first.startsWith("###")) continue;
    if (first.includes("|")) kick.push(n);
    const h = first.split("|").pop() ?? "";
    acc += h.match(accentRe)?.length ?? 0;
  }
  if (acc > 3) E.push(`accents ${acc}`);
  if (kick.length > 3) E.push(`kickers ${kick.length}`);
  const rend = names.filter((n) => n !== "Answer");
  for (let i = 0; i + 1 < rend.length; i++) {
    if (kick.includes(rend[i]) && kick.includes(rend[i + 1]))
      E.push(`adjacent kickers ${rend[i]},${rend[i + 1]}`);
  }
  const items = (n: string) =>
    (S.get(n) ?? "").split("\n").filter((l) => l.startsWith("- **"));
  const counts: Record<string, [number, number]> = {
    Feel: [3, 8],
    Kinds: [3, 6],
    Visit: [3, 6],
    Bring: [3, 8],
    Practical: [4, 8],
  };
  for (const [n, [lo, hi]] of Object.entries(counts)) {
    if (S.has(n) && !(lo <= items(n).length && items(n).length <= hi))
      E.push(`${n} ${items(n).length}`);
  }
  for (const l of items("Feel")) {
    const mm = l.match(/\| icon: (\S+)$/);
    if (!mm) E.push("feel row without icon");
    else {
      iconUse.set(mm[1], (iconUse.get(mm[1]) ?? 0) + 1);
      if (!ICON_KEYS.has(mm[1])) E.push("unknown icon " + mm[1]);
    }
  }
  const tabs = S.get("Help")?.match(/^### /gm)?.length ?? 0;
  if (S.has("Help") && !(2 <= tabs && tabs <= 4)) E.push(`tabs ${tabs}`);
  const helpImgs = [...(S.get("Help") ?? "").matchAll(/^image: (\S+)/gm)].map(
    (m) => m[1],
  );
  for (const im of helpImgs) {
    if (!IMGS.has(im)) E.push("bad image " + im);
    if (im === hero) E.push("tab image = hero " + im);
  }
  if (new Set(helpImgs).size !== helpImgs.length) E.push("dup tab image");
  const fq = S.get("FAQ")?.match(/^### /gm)?.length ?? 0;
  if (!(4 <= fq && fq <= 8)) E.push(`faq ${fq}`);
  for (const q of (S.get("FAQ") ?? "").split(/^### /m).slice(1)) {
    const w = q
      .slice(q.indexOf("\n") + 1)
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
    if (w > 95 || w < 20) E.push(`faq words ${w}`);
  }
  const ur = (S.get("Urgent") ?? "")
    .split("\n")
    .filter((l) => l.startsWith("- ")).length;
  if (!(2 <= ur && ur <= 5)) E.push(`urgent ${ur}`);
  const links = [...body.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1]);
  for (const L of links) {
    if (!routes.has(L)) E.push("bad link " + L);
    if (L === `/${hubName}/${slug}/`) E.push("self link");
  }
  if (new Set(links).size !== links.length) E.push("dup link target");
  for (const r of (fm.match(/^related: \[(.*)\]/m)?.[1] ?? "").split(",")) {
    const t = r.trim();
    if (t && !slugs.has(t) && !EXTRA_ROUTES.has("/" + t + "/"))
      E.push("bad related " + t);
  }
  const wc = (n: string) =>
    (S.get(n) ?? "")
      .replace(/[#*|>[\]()]/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  const core = ["Answer", "Feel", "Kinds", "Understand", "Signature"].reduce(
    (n, k) => n + wc(k),
    0,
  );
  const total = body
    .replace(/[#*|>]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const confirms = s.match(/\[CONFIRM/g)?.length ?? 0;
  contentRows.push({
    hub: hubName,
    slug,
    core,
    total,
    links: links.length,
    faqs: fq,
    confirms,
    kickers: kick.length,
    accents: acc,
  });
  for (const e of E) contentErrors.push(`${slug}: ${e}`);
}

/* ------------------------------------------------------------------
   JSON-LD cleanliness: scan the prerendered HTML for the 30 page routes.
   Fails on [CONFIRM], markdown syntax (**, *, ](, [link]), or em/en
   dashes inside any ld+json string.
------------------------------------------------------------------- */
const jsonldErrors: string[] = [];
let jsonldPages = 0;
const LD_RE = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
const LD_BAD = [
  ["CONFIRM", /CONFIRM/],
  ["em/en dash", /[—–]/],
  ["markdown bold", /\*\*/],
  ["markdown link", /\]\(/],
] as const;
for (const { hub: hubName, slug } of pageFiles) {
  const htmlPath = path.join(NEXT_APP, hubName, slug + ".html");
  if (!fs.existsSync(htmlPath)) {
    jsonldErrors.push(
      `${hubName}/${slug}: no prerendered html (run npm run build)`,
    );
    continue;
  }
  const html = fs.readFileSync(htmlPath, "utf8");
  let found = false;
  for (const m of html.matchAll(LD_RE)) {
    for (const [label, re] of LD_BAD) {
      if (re.test(m[1]))
        jsonldErrors.push(`${hubName}/${slug}: ${label} in JSON-LD`);
    }
    found = true;
  }
  if (found) jsonldPages++;
}

/* ------------------------------------------------------------------
   Old clinic hours (before the Nov 2026 change) must not appear in any
   built page: 16:00, 13:00, 19:00, "4 pm to 7 pm", "1 pm to 4 pm" and the
   short forms. (Chart ticks such as "4 pm" on their own are fine.)
------------------------------------------------------------------- */
const oldHoursErrors: string[] = [];
const OLD_HOURS = [
  /16:00/,
  /13:00/,
  /19:00/,
  /(?<![\d:])4 pm to 7 pm/,
  /(?<![\d:])1 pm to [45] pm/,
  /(?<![\d:])4 to 7 pm/,
  /(?<![\d:])1 to [45] pm/,
  /Tuesday to Thursday/,
  /Monday and Friday/,
] as const;
const walkHtml = (dir: string): string[] =>
  fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { withFileTypes: true })
        .flatMap((e) =>
          e.isDirectory()
            ? walkHtml(path.join(dir, e.name))
            : e.name.endsWith(".html")
              ? [path.join(dir, e.name)]
              : [],
        )
    : [];
for (const f of walkHtml(NEXT_APP)) {
  const html = fs.readFileSync(f, "utf8");
  for (const re of OLD_HOURS)
    if (re.test(html))
      oldHoursErrors.push(`${path.relative(NEXT_APP, f)}: old hours ${re}`);
}

const section = (title: string, items: string[]) => {
  console.log(`\n## ${title} — ${items.length}`);
  items.forEach((i) => console.log(`  ${i}`));
};

console.log("launch-check");
section("[CONFIRM] markers remaining", findings.confirm);
section("em/en dashes", findings.dashes);
section("banned words", findings.banned);
section('siteConfig "CONFIRM" values', findings.config);
section("content/pages structure", contentErrors);
section("JSON-LD cleanliness (prerendered)", jsonldErrors);
section("old clinic hours in built HTML", oldHoursErrors);

console.log("\nhub,slug,core,total,inlineLinks,faqs,confirms,kickers,accents");
for (const r of contentRows)
  console.log(
    [
      r.hub,
      r.slug,
      r.core,
      r.total,
      r.links,
      r.faqs,
      r.confirms,
      r.kickers,
      r.accents,
    ].join(","),
  );
console.log(
  "\nicons " +
    JSON.stringify(
      Object.fromEntries(
        [...iconUse.entries()].sort(([a], [b]) => a.localeCompare(b)),
      ),
    ),
);
console.log(`json-ld pages scanned: ${jsonldPages}`);

const total =
  findings.confirm.length +
  findings.dashes.length +
  findings.banned.length +
  findings.config.length +
  contentErrors.length +
  jsonldErrors.length +
  oldHoursErrors.length;
console.log(`\n${total === 0 ? "PASS" : `FAIL - ${total} unresolved item(s)`}`);
process.exit(total === 0 ? 0 : 1);
