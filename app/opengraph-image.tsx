import { renderOg, OG_SIZE } from "@/lib/og";
import { siteConfig } from "@/lib/site-config";

export const alt = `${siteConfig.name}: psychiatry and pulmonology in East of Kailash, New Delhi`;
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOg({
    eyebrow: "Psychiatry and pulmonology · East of Kailash",
    title: "Care for how you *feel* and how you *breathe*",
  });
}
