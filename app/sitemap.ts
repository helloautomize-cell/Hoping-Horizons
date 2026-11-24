import type { MetadataRoute } from "next";
import { CONTENT, type Doc } from "@/lib/content/load";
import { siteConfig } from "@/lib/site-config";

// lastModified comes from the content frontmatter: dateModified (library),
// lastReviewed (medical pages, when confirmed), lastUpdated (legal),
function lastModified(doc: Doc): string | undefined {
  const d = doc.data as Record<string, unknown>;
  for (const raw of [
    d.dateModified,
    d.lastReviewed,
    d.lastUpdated,
    d.datePublished,
  ]) {
    if (!raw) continue;
    const s =
      raw instanceof Date ? raw.toISOString().slice(0, 10) : String(raw);
    if (!s.includes("CONFIRM")) return s;
  }
  return undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url + "/",
      lastModified: undefined,
      images: [`${siteConfig.url}/api/og/`],
    },
  ];
  for (const doc of CONTENT) {
    entries.push({
      url: `${siteConfig.url}${doc.data.url}`,
      lastModified: lastModified(doc),
      images: [`${siteConfig.url}/api/og${doc.data.url}`],
    });
  }
  return entries;
}
