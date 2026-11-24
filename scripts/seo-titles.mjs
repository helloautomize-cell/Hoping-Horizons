#!/usr/bin/env node
// SEO titles/descriptions CSV export for review; also flags duplicates.
// Writes seo-titles.csv at the repo root (gitignored).
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "resources/content");
const OUT = path.join(ROOT, "seo-titles.csv");

const HOME = {
  url: "/",
  seoTitle: "Psychiatrist and Pulmonologist in East of Kailash, New Delhi",
  description:
    "Hoping Horizons Clinic: psychiatry and lung care under one roof in East of Kailash, New Delhi. Dr. Pallavi Rajhans and Dr. Anish Kumar.",
};

function* walk(dir) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else if (name.endsWith(".md")) yield p;
  }
}

function fm(file) {
  const text = fs.readFileSync(file, "utf8");
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const out = {};
  if (!m) return out;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^([A-Za-z]+):\s*(.*)$/);
    if (kv) out[kv[1]] = kv[2].replace(/^"|"$/g, "").trim();
  }
  return out;
}

const csv = (v) => `"${String(v ?? "").replaceAll('"', '""')}"`;

const rows = [["url", "title", "title_len", "description", "description_len"]];
const seen = new Map();
const dupes = [];

const docs = [HOME];
for (const f of walk(CONTENT_DIR)) {
  const d = fm(f);
  if (d.url) docs.push(d);
}
docs.sort((a, b) => a.url.localeCompare(b.url));

for (const d of docs) {
  rows.push([
    d.url,
    d.seoTitle,
    String(d.seoTitle?.length ?? 0),
    d.description,
    String(d.description?.length ?? 0),
  ]);
  for (const [key, val] of [
    ["title", d.seoTitle],
    ["description", d.description],
  ]) {
    if (!val) continue;
    const k = `${key}:${val}`;
    if (seen.has(k)) dupes.push(`${d.url} duplicates ${key} of ${seen.get(k)}`);
    else seen.set(k, d.url);
  }
}

fs.writeFileSync(OUT, rows.map((r) => r.map(csv).join(",")).join("\n") + "\n");
console.log(`wrote ${path.relative(ROOT, OUT)} (${docs.length} URLs)`);
if (dupes.length) {
  console.log("DUPLICATES:");
  for (const d of dupes) console.log(`  ${d}`);
  process.exitCode = 1;
} else {
  console.log("all titles and descriptions unique");
}
