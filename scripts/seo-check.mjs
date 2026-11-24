#!/usr/bin/env node
// Crawls the served site and checks the SEO/AEO/GEO baseline per page and
// for the crawl endpoints. Run `next build && next start` first.
// Usage: node scripts/seo-check.mjs [base-url]   (default http://localhost:3000)
import fs from "node:fs";
import path from "node:path";

const BASE = (process.argv[2] ?? "http://localhost:3000").replace(/\/+$/, "");
const ROOT = process.cwd();

const cfg = fs.readFileSync(path.join(ROOT, "lib/site-config.ts"), "utf8");
const CANON_HOST = new URL(cfg.match(/\burl:\s*"([^"]+)"/)?.[1] ?? BASE).host;

const FORBIDDEN = [
  /\bTODO\b/,
  /\bFIXME\b/,
  /lorem ipsum/i,
  /\[object Object\]/,
  />\s*undefined\s*</,
  />\s*NaN\s*</,
  /\[CONFIRM(?::[^\]]*)?\]/,
];

const fail = [];
const warn = [];
const ok = (cond, label, detail = "") => {
  if (!cond) fail.push(`${label}${detail ? ` — ${detail}` : ""}`);
};

async function get(url, redirect = "manual") {
  try {
    return await fetch(BASE + url, {
      redirect,
      signal: AbortSignal.timeout(10000),
    });
  } catch (e) {
    return { ok: false, status: 0, url, error: String(e) };
  }
}
const text = async (r) => (r.text ? await r.text() : "");

// Route inventory from the live sitemap.
const sm = await get("/sitemap.xml");
const smXml = await text(sm);
const urls = [...smXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => new URL(m[1]).pathname,
);
ok(sm.status === 200, "sitemap.xml serves 200", `got ${sm.status}`);
ok(urls.length > 0, "sitemap lists URLs");

for (const url of urls) {
  const res = await get(url);
  const html = await text(res);
  ok(res.status === 200, `${url} status 200`, `got ${res.status}`);
  if (res.status !== 200) continue;

  const head = html.match(/<head[\s\S]*?<\/head>/)?.[0] ?? "";
  const titles = [...head.matchAll(/<title[^>]*>([^<]*)<\/title>/g)];
  ok(titles.length === 1, `${url} exactly one <title>`, `got ${titles.length}`);
  const tlen = titles[0]?.[1]?.length ?? 0;
  if (tlen > 70) warn.push(`${url} title ${tlen} chars`);

  const desc = html.match(
    /<meta[^>]+name="description"[^>]+content="([^"]*)"/,
  )?.[1];
  ok(!!desc, `${url} meta description present`);
  if (desc && (desc.length < 50 || desc.length > 170))
    warn.push(`${url} description ${desc.length} chars`);

  const canon = html.match(/<link[^>]+rel="canonical"[^>]+href="([^"]*)"/)?.[1];
  ok(!!canon, `${url} canonical present`);
  ok(
    canon === `https://${CANON_HOST}${url}`,
    `${url} canonical matches URL`,
    `got ${canon}`,
  );

  const h1s = [...html.matchAll(/<h1[\s>]/g)].length;
  ok(h1s === 1, `${url} exactly one <h1>`, `got ${h1s}`);

  const ld = [
    ...html.matchAll(
      /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g,
    ),
  ];
  ok(ld.length >= 1, `${url} JSON-LD present`);
  for (const m of ld) {
    try {
      JSON.parse(m[1]);
    } catch {
      fail.push(`${url} JSON-LD does not parse`);
    }
    for (const re of [/CONFIRM/, /undefined/, /\[object Object\]/])
      ok(!re.test(m[1]), `${url} JSON-LD leak ${re}`);
  }

  for (const re of FORBIDDEN)
    ok(!re.test(html), `${url} forbidden token ${re}`);

  // Markdown mirror (content pages; the home page has no content doc).
  if (url !== "/") {
    const md = await get(url.slice(0, -1) + ".md");
    ok(md.status === 200, `${url}.md mirror serves 200`, `got ${md.status}`);
  }
}

// Endpoint checks.
const robots = await text(await get("/robots.txt"));
const preLaunch =
  /Disallow:\s*\/\s*$/m.test(robots) && !/sitemap/i.test(robots);
if (!preLaunch) {
  ok(/sitemap/i.test(robots), "robots.txt declares sitemap");
  ok(/Disallow:\s*\/api\//.test(robots), "robots.txt disallows /api/");
}

const llms = await text(await get("/llms.txt"));
ok(llms.includes("## Doctors"), "llms.txt has Doctors section");
ok(llms.includes("Key facts"), "llms.txt has Key facts");
ok(!/CONFIRM/.test(llms), "llms.txt has no CONFIRM leak");
const llmsFull = await text(await get("/llms-full.txt"));
ok(llmsFull.includes("PAGE TYPE:"), "llms-full.txt has page-type headers");
ok(!/CONFIRM/.test(llmsFull), "llms-full.txt has no CONFIRM leak");

// Redirects: single hop to a 200.
for (const from of ["/all-doctors/", "/blog/"]) {
  const r1 = await get(from);
  const loc = r1.headers?.get("location");
  ok(
    r1.status === 301 || r1.status === 308,
    `${from} redirects`,
    `got ${r1.status}`,
  );
  if (loc) {
    const r2 = await get(new URL(loc, BASE).pathname);
    ok(r2.status === 200, `${from} target serves 200`, `got ${r2.status}`);
  }
}
// No-slash normalizes in one hop.
const ns = await get("/contact");
const nsLoc = ns.headers?.get("location");
ok(
  ns.status === 301 || ns.status === 308,
  "/contact (no slash) redirects",
  `got ${ns.status}`,
);
ok(
  nsLoc?.endsWith("/contact/"),
  "/contact (no slash) lands on /contact/",
  `got ${nsLoc}`,
);

// Gone and not-found.
for (const p of ["/author/x/", "/feed", "/wp-content/x/"]) {
  const r = await get(p);
  ok(r.status === 410, `${p} returns 410`, `got ${r.status}`);
}
for (const p of ["/no-such-page-here/", "/health-library/no-such/"]) {
  const r = await get(p);
  ok(r.status === 404, `${p} returns 404`, `got ${r.status}`);
}

console.log(`seo-check — ${BASE}`);
console.log(`\nchecked ${urls.length} sitemap URLs`);
if (warn.length) {
  console.log(`\nWARNINGS (${warn.length})`);
  warn.forEach((w) => console.log(`  ~ ${w}`));
}
if (fail.length) {
  console.log(`\nFAILURES (${fail.length})`);
  fail.forEach((f) => console.log(`  x ${f}`));
}
console.log(`\n${fail.length === 0 ? "PASS" : "FAIL"}`);
process.exit(fail.length === 0 ? 0 : 1);
