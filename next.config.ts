import type { NextConfig } from "next";
import { siteConfig } from "./lib/site-config";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  trailingSlash: true,
  // Middleware performs the slash normalization itself, so old URLs
  // redirect in a single hop instead of slash-add + map (two 301s).
  skipTrailingSlashRedirect: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    // Third parties are allowlisted by purpose, not blanket: YouTube-nocookie,
    // Instagram and Maps only inside frames after a click, GA and Speed Insights only
    // after consent scripts load them. wa.me is a link target, never a script.
    const csp = [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "img-src 'self' data:",
      "font-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      // unsafe-eval only in dev: React uses eval() for callstack debugging.
      `script-src 'self' 'unsafe-inline'${
        process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""
      } https://www.googletagmanager.com https://va.vercel-scripts.com`,
      "connect-src 'self' https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://va.vercel-scripts.com",
      "frame-src https://www.youtube-nocookie.com https://www.instagram.com https://www.google.com",
      "upgrade-insecure-requests",
    ].join("; ");
    const security = [
      { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), interest-cohort=(), browsing-topics=()" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: csp },
    ];
    // Until launch every host also gets noindex so the preview can never rank.
    if (!siteConfig.siteIndexable) {
      security.push({ key: "X-Robots-Tag", value: "noindex" });
    }
    return [{ source: "/:path*", headers: security }];
  },
};

export default nextConfig;
