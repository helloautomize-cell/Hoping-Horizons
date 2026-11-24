import { NextResponse, type NextRequest } from "next/server";
import { REDIRECTS, GONE_PREFIXES } from "@/lib/nav";
import { getDoc } from "@/lib/content/load";
import { canonicalHostLive } from "@/lib/indexing";
import { siteConfig } from "@/lib/site-config";

// Old site URLs: single-hop 301s via REDIRECTS, and 410 Gone
// for demo author/category URLs plus WordPress leftovers. trailingSlash
// normalization is skipped in next.config (skipTrailingSlashRedirect) so this
// proxy performs it - keeping even no-slash old URLs to one hop.

const GONE_HTML = `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Gone | Hoping Horizons Clinic</title><style>body{margin:0;font-family:Figtree,system-ui,sans-serif;background:#FEFEFE;color:#2B2620;display:flex;min-height:100vh;align-items:center;justify-content:center;padding:24px}main{max-width:520px}p{line-height:1.6;color:#5E5A4E}a{color:#2B2620;font-weight:600}a.btn{display:inline-block;background:#F29D0F;color:#2B2620;text-decoration:none;padding:12px 22px;border-radius:999px;margin-top:8px}.cr{margin-top:24px;padding-top:16px;border-top:1px solid #EEE6D6;font-size:13px;color:#7C786A;text-align:left}.cr a{color:#E08E06;font-weight:500}</style></head><body><main><h1>This page is gone.</h1><p>The page you were looking for no longer exists. It may have been part of an older version of this website.</p><p><a class="btn" href="/">Go to the homepage</a></p><p>In an emergency call <a href="tel:112">112</a> or an ambulance on <a href="tel:108">108</a>. Mental health crisis: <a href="tel:14416">Tele-MANAS 14416</a>, free, 24x7.</p><p class="cr">Powered by <a href="https://www.automizemedialabs.com/" target="_blank" rel="noopener nofollow">Automize Media Labs</a></p></main></body></html>`;

const gone = () =>
  new NextResponse(GONE_HTML, {
    status: 410,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });

const NOT_FOUND_HTML = GONE_HTML.replace(
  "This page is gone.",
  "Page not found.",
).replace(
  "The page you were looking for no longer exists. It may have been part of an older version of this website.",
  "The page you were looking for does not exist. It may have moved, or the link may be wrong.",
);

const notFound = () =>
  new NextResponse(NOT_FOUND_HTML, {
    status: 404,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex",
    },
  });

export function proxy(req: NextRequest) {
  let p = req.nextUrl.pathname;

  // Markdown mirror: /path/to/page.md serves the page's plain Markdown.
  if (p.endsWith(".md")) {
    const page = `${p.slice(0, -3)}/`.replace(/\/+/g, "/");
    if (page === "//" || page === "/") {
      if (getDoc("/"))
        return NextResponse.rewrite(new URL("/api/md/", req.url));
    } else if (getDoc(page)) {
      return NextResponse.rewrite(new URL(`/api/md${page}`, req.url));
    }
    return new NextResponse("Not found", { status: 404 });
  }

  // One canonical host: everything that is not siteConfig.url 308s to it —
  // but only once the domain is live (CANONICAL_HOST_LIVE env flag).
  // *.vercel.app deployment URLs are exempt: they stay directly reachable
  // as previews (noindexed) before and after domain-shift.
  const host = req.headers.get("host") ?? "";
  const canon = new URL(siteConfig.url);
  const isLocal = host.startsWith("localhost") || host.startsWith("127.");
  const isVercelPreview =
    host.endsWith(".vercel.app") || host === process.env.VERCEL_URL;
  if (
    siteConfig.siteIndexable &&
    canonicalHostLive &&
    !isLocal &&
    !isVercelPreview &&
    host !== canon.host &&
    !host.endsWith(".localhost")
  ) {
    const target = new URL(req.nextUrl.pathname + req.nextUrl.search, canon);
    return NextResponse.redirect(target, { status: 308 });
  }

  // Normalize to trailing slash (matches our canonical routes).
  if (p !== "/" && !p.endsWith("/")) p += "/";

  const target = REDIRECTS[p];
  if (target) {
    return NextResponse.redirect(new URL(target, req.url), { status: 301 });
  }

  // WordPress leftovers and demo URLs: 410 so search drops them quickly.
  if (
    GONE_PREFIXES.some((pre) => p.startsWith(pre)) ||
    /^\/(wp-content|wp-json|wp-includes|xmlrpc\.php|feed)\b/.test(p)
  ) {
    return gone();
  }

  // Trailing-slash normalization for every other page URL (single hop).
  if (p !== req.nextUrl.pathname) {
    return NextResponse.redirect(new URL(p, req.url), { status: 301 });
  }

  // Every remaining path must resolve to a content page. Unknown URLs get a
  // real 404 here — without this, an unprerendered catch-all can answer 200
  // with not-found content on a cold hit (soft-404). Dev-only routes
  // (e.g. /dev/feel-icons) bypass the check outside production; in
  // production they still 404 here and in the page itself.
  if (p !== "/" && !getDoc(p)) {
    if (process.env.NODE_ENV !== "production" && p.startsWith("/dev/"))
      return NextResponse.next();
    return notFound();
  }

  return NextResponse.next();
}

// Skip metadata images as well as internals, API routes, and file paths:
// Next.js serves /opengraph-image without a slash. .md is handled above.
export const config = {
  matcher: [
    "/((?!_next/|_not-found|api/|opengraph-image(?:/|$)|.*\\.[\\w-]{1,10}$).*)",
    "/:path*.md",
  ],
};
