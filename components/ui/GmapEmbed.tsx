import type { ReactNode } from "react";
import { siteConfig } from "@/lib/site-config";

// Google Maps embed — a plain lazy iframe laid over a brand facade. Google is
// only contacted when the map nears the viewport (native loading="lazy"), and
// the embed covers the facade once it paints. Server component, no client JS.
//
// The facade doubles as the loading state (shimmer sweep in CSS, off under
// reduced-motion). Pass custom art via `facade`, e.g. the illustrated route
// map on the contact page; otherwise an abstract brand map is drawn.

const { name, address } = siteConfig;

// Neutral loading surface — soft tile blocks plus the CSS shimmer sweep. It
// reads as "map loading", not as a drawn map, so the real embed is the only
// map on the page once Google paints.
function DefaultFacade() {
  return (
    <svg
      className="gmap-art"
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g fill="#E9DECD">
        <rect x="30" y="30" width="230" height="130" rx="12" />
        <rect x="300" y="30" width="180" height="130" rx="12" />
        <rect x="520" y="30" width="260" height="130" rx="12" />
        <rect x="820" y="30" width="340" height="130" rx="12" />
        <rect x="30" y="200" width="170" height="180" rx="12" />
        <rect x="240" y="200" width="300" height="180" rx="12" />
        <rect x="580" y="200" width="200" height="180" rx="12" />
        <rect x="820" y="200" width="340" height="180" rx="12" />
        <rect x="260" y="420" width="220" height="90" rx="12" />
        <rect x="520" y="420" width="300" height="90" rx="12" />
      </g>
    </svg>
  );
}

export function GmapEmbed({
  title,
  facade,
  className = "",
}: {
  title?: string;
  facade?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`gmap${className ? ` ${className}` : ""}`}>
      <div className="gmap-fac" aria-hidden="true">
        {facade ?? <DefaultFacade />}
      </div>
      <iframe
        src={address.mapsEmbed}
        title={
          title ??
          `Map: ${name}, ${address.building} ${address.unit}, ${address.area}, ${address.city}`
        }
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
