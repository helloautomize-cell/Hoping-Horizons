#!/usr/bin/env node
// Route table: URL | template | title len | description len | HTTP status.
// Reads resources/content/** frontmatter for the route list and meta lengths;
// fetches each route from BASE_URL (default http://localhost:3000).
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, "resources/content");
const BASE = process.env.BASE_URL ?? "http://localhost:3000";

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

function templateFor(file) {
  const rel = path.relative(CONTENT_DIR, file).replaceAll(path.sep, "/");
  if (rel.startsWith("pages/")) return "service/condition";
  if (rel.startsWith("hubs/")) return "hub";
  if (rel.startsWith("legal/")) return "legal";
  if (rel === "health-library/index.md") return "library-index";
  if (rel.startsWith("health-library/")) return "library-post";
  if (rel.startsWith("standard/")) return "standard";
  return "?";
}

const rows = [
  { url: "/", template: "home (placeholder)", title: "", desc: "" },
];
for (const file of walk(CONTENT_DIR)) {
  const f = fm(file);
  if (!f.url) continue;
  rows.push({
    url: f.url,
    template: templateFor(file),
    title: f.seoTitle ?? f.title ?? "",
    desc: f.description ?? "",
  });
}
rows.sort((a, b) => a.url.localeCompare(b.url));

console.log(`Route table — ${rows.length} routes (base ${BASE})`);
console.log("STATUS  TITLE  DESC  TEMPLATE            URL");
let bad = 0;
for (const r of rows) {
  let status = "n/a";
  try {
    const res = await fetch(new URL(r.url, BASE), { redirect: "manual" });
    status = String(res.status);
  } catch {
    status = "ERR";
  }
  if (status !== "200") bad++;
  const t = r.title ? String(r.title.length) : "-";
  const dsc = r.desc ? String(r.desc.length) : "-";
  console.log(
    `${status.padEnd(7)} ${t.padStart(3)}   ${dsc.padStart(3)}   ${r.template.padEnd(19)} ${r.url}`,
  );
}
console.log(`\n${rows.length - bad}/${rows.length} routes returned 200`);
process.exit(bad ? 1 : 0);
