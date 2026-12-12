// Content registry: reads resources/content/**, validates frontmatter with
// Zod at module load (an invalid file fails the build), exposes lookups.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import {
  pageFrontmatter,
  standardFrontmatter,
  legalFrontmatter,
  libraryIndexFrontmatter,
  libraryPostFrontmatter,
  type PageFrontmatter,
  type StandardFrontmatter,
  type LegalFrontmatter,
  type LibraryIndexFrontmatter,
  type LibraryPostFrontmatter,
} from "./schema";
import { parsePageSections, validatePageDoc } from "./sections";

export type Kind =
  "page" | "hub" | "standard" | "legal" | "library-index" | "library-post";

export type Doc =
  | { kind: "page"; file: string; data: PageFrontmatter; body: string }
  | {
      kind: "hub";
      file: string;
      data: StandardFrontmatter & { hub: string };
      body: string;
    }
  | { kind: "standard"; file: string; data: StandardFrontmatter; body: string }
  | { kind: "legal"; file: string; data: LegalFrontmatter; body: string }
  | {
      kind: "library-index";
      file: string;
      data: LibraryIndexFrontmatter;
      body: string;
    }
  | {
      kind: "library-post";
      file: string;
      data: LibraryPostFrontmatter;
      body: string;
    };

const DIR = path.join(process.cwd(), "resources/content");

function mdFiles(dir: string): string[] {
  const abs = path.join(DIR, dir);
  if (!fs.existsSync(abs)) return [];
  return fs
    .readdirSync(abs)
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join(abs, f));
}

function fail(file: string, err: unknown): never {
  const msg = err instanceof Error ? err.message : String(err);
  throw new Error(`Invalid content file ${file}:\n${msg}`);
}

function load(): Doc[] {
  const docs: Doc[] = [];
  const push = (file: string, doc: Doc) => docs.push(doc);

  for (const hub of ["psychiatry", "pulmonology", "shared"] as const) {
    for (const file of mdFiles(`pages/${hub}`)) {
      const { data, content } = matter.read(file);
      try {
        push(file, {
          kind: "page",
          file,
          data: pageFrontmatter.parse(data),
          body: content,
        });
      } catch (e) {
        fail(file, e);
      }
    }
  }
  for (const file of mdFiles("hubs")) {
    const { data, content } = matter.read(file);
    try {
      const parsed = standardFrontmatter.parse(data);
      if (!parsed.hub) fail(file, new Error("hub file needs a hub field"));
      push(file, {
        kind: "hub",
        file,
        data: parsed as StandardFrontmatter & { hub: string },
        body: content,
      });
    } catch (e) {
      fail(file, e);
    }
  }
  for (const file of mdFiles("standard")) {
    const { data, content } = matter.read(file);
    try {
      push(file, {
        kind: "standard",
        file,
        data: standardFrontmatter.parse(data),
        body: content,
      });
    } catch (e) {
      fail(file, e);
    }
  }
  for (const file of mdFiles("legal")) {
    const { data, content } = matter.read(file);
    try {
      push(file, {
        kind: "legal",
        file,
        data: legalFrontmatter.parse(data),
        body: content,
      });
    } catch (e) {
      fail(file, e);
    }
  }
  for (const file of [
    ...mdFiles("health-library"),
    ...mdFiles("answers"),
    ...mdFiles("patient-guides"),
  ]) {
    const { data, content } = matter.read(file);
    const isIndex = path.basename(file) === "index.md";
    try {
      if (isIndex) {
        push(file, {
          kind: "library-index",
          file,
          data: libraryIndexFrontmatter.parse(data),
          body: content,
        });
      } else {
        push(file, {
          kind: "library-post",
          file,
          data: libraryPostFrontmatter.parse(data),
          body: content,
        });
      }
    } catch (e) {
      fail(file, e);
    }
  }

  // Page-level checks that need the full route set (link targets): parse each
  // page's body, resolve its section order, and fail the build on violations.
  const allowedLinks = new Set([
    ...docs.filter((d) => d.kind === "page").map((d) => d.data.url),
    "/mind-and-lungs/",
    "/quit-smoking/",
  ]);
  for (const d of docs) {
    if (d.kind !== "page") continue;
    try {
      const s = parsePageSections(d.body, {
        order: d.data.order,
        type: d.data.type,
        file: d.file,
      });
      validatePageDoc(d.file, d.data, s, allowedLinks);
    } catch (e) {
      fail(d.file, e);
    }
  }
  return docs;
}

export const CONTENT: Doc[] = load();

const byUrl = new Map(CONTENT.map((d) => [d.data.url, d]));

export function getDoc(url: string): Doc | undefined {
  return byUrl.get(url);
}

export function getHubDocs(
  hub: "psychiatry" | "pulmonology" | "shared",
): Extract<Doc, { kind: "page" }>[] {
  return CONTENT.filter(
    (d): d is Extract<Doc, { kind: "page" }> =>
      d.kind === "page" && d.data.hub === hub,
  );
}

export function getDocsByKind<K extends Kind>(
  kind: K,
): Extract<Doc, { kind: K }>[] {
  return CONTENT.filter((d): d is Extract<Doc, { kind: K }> => d.kind === kind);
}

/** Resolve a `related` slug to its doc (searches all content by file name). */
export function getDocBySlug(slug: string): Doc | undefined {
  return CONTENT.find(
    (d) => path.basename(d.file, ".md") === slug || d.data.url === slug,
  );
}
