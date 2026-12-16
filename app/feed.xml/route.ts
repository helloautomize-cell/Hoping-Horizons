import { CONTENT } from "@/lib/content/load";
import { siteConfig } from "@/lib/site-config";

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// RSS for the health library. Only posts with a real published date are
// listed; CONFIRM placeholders stay out.
export function GET() {
  const posts = CONTENT.filter((d) => d.kind === "library-post")
    .map((d) => {
      const date = "datePublished" in d.data ? d.data.datePublished : "";
      if (!date || String(date).includes("CONFIRM")) return "";
      const url = `${siteConfig.url}${d.data.url}`;
      return [
        "<item>",
        `<title>${esc(d.data.title)}</title>`,
        `<link>${url}</link>`,
        `<guid isPermaLink="true">${url}</guid>`,
        `<description>${esc(d.data.description)}</description>`,
        `<pubDate>${new Date(String(date)).toUTCString()}</pubDate>`,
        "</item>",
      ].join("\n");
    })
    .filter(Boolean)
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(siteConfig.name)} patient guides</title>
<link>${siteConfig.url}/patient-guides/</link>
<atom:link href="${siteConfig.url}/feed.xml" rel="self" type="application/rss+xml"/>
<description>Patient-friendly health articles from ${esc(siteConfig.name)}, ${siteConfig.address.area}, ${siteConfig.address.city}.</description>
<language>en-in</language>
${posts}
</channel>
</rss>`;

  return new Response(xml, {
    headers: { "content-type": "application/rss+xml; charset=utf-8" },
  });
}
