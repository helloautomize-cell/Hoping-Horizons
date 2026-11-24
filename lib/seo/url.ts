// Canonical URL helpers. NEXT_PUBLIC_SITE_URL may override the baked-in
// host (preview/staging), otherwise siteConfig.url is the canonical origin.
import { siteConfig } from "@/lib/site-config";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url
).replace(/\/+$/, "");

/** Absolute URL for a site-relative path (with or without a leading slash). */
export function abs(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
