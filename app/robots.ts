import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

// Search engines, AI assistants and link-preview crawlers are welcome.
// While siteIndexable is false every agent gets Disallow: / on every host,
// so the preview deployment can never be indexed.
const AI_CRAWLERS = [
  "Googlebot",
  "Googlebot-Image",
  "Googlebot-Video",
  "Google-Extended",
  "Bingbot",
  "Applebot",
  "Applebot-Extended",
  "DuckDuckBot",
  "DuckAssistBot",
  "YandexBot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Meta-ExternalAgent",
  "Meta-ExternalFetcher",
  "Amazonbot",
  "MistralAI-User",
  "cohere-ai",
  "YouBot",
  "CCBot",
  "DiffBot",
  "Bytespider",
  "facebookexternalhit",
  "WhatsApp",
  "LinkedInBot",
  "Twitterbot",
];

export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.siteIndexable) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [
      { userAgent: "*", allow: ["/", "/api/og/"], disallow: "/api/" },
      ...AI_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: ["/", "/api/og/"], // OG images are listed as sitemap image:loc
        disallow: "/api/",
      })),
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    // Machine-readable summaries for LLM agents:
    //   /llms.txt      - clinic facts and page map
    //   /llms-full.txt - every indexable page as text
    //   /*.md          - any page URL with a .md suffix serves Markdown
  };
}
