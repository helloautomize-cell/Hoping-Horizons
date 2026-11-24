#!/usr/bin/env node
// IndexNow ping: submits the sitemap URLs to api.indexnow.org so Bing and
// partner engines recrawl quickly after a deploy. Launch-only: the script
// refuses to run while siteConfig.siteIndexable is false.
// Usage: node scripts/indexnow.mjs [--dry-run]
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const cfg = fs.readFileSync(path.join(ROOT, "lib/site-config.ts"), "utf8");
// siteIndexable derives from env (see lib/indexing.ts): production deploys
// index, previews do not. Mirror that check here rather than parsing the file.
const indexable =
  process.env.VERCEL_ENV === "production" ||
  process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
const siteUrl = cfg.match(/\burl:\s*"([^"]+)"/)?.[1] ?? "";
const host = new URL(siteUrl).host;
const KEY = cfg.match(/indexNowKey:\s*"([^"]+)"/)?.[1] ?? "";
const DRY = process.argv.includes("--dry-run");

if (!indexable) {
  console.log(
    "siteIndexable is false: IndexNow stays disabled until launch. Deploy to production or set NEXT_PUBLIC_ALLOW_INDEXING=true, then rerun.",
  );
  process.exit(0);
}

const urls = [];

// Pull the URL list from the built sitemap (public file served at launch).
const smRes = await fetch(`${siteUrl}/sitemap.xml`).catch(() => null);
if (smRes?.ok) {
  const xml = await smRes.text();
  for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.push(m[1]);
}
if (!urls.length) {
  console.log(
    `could not fetch ${siteUrl}/sitemap.xml; deploy first, then rerun.`,
  );
  process.exit(1);
}

const payload = {
  host,
  key: KEY,
  keyLocation: `${siteUrl}/${KEY}.txt`,
  urlList: urls,
};

if (DRY) {
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "content-type": "application/json; charset=utf-8" },
  body: JSON.stringify(payload),
});
console.log(`IndexNow: HTTP ${res.status} for ${urls.length} URL(s)`);
