import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

// Minimal PWA manifest: name, theme colors and the favicon set. No install
// prompt is wanted, so display stays "browser".
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: "Hoping Horizons",
    description: siteConfig.tagline,
    start_url: "/",
    display: "browser",
    background_color: "#FEFEFE",
    theme_color: "#F29D0F",
    icons: [{ src: "/favicon.ico", sizes: "48x48", type: "image/x-icon" }],
  };
}
