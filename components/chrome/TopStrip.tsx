import { siteConfig } from "@/lib/site-config";
import { LiveStatus } from "./LiveStatus";
import { TextSize } from "./TextSize";

const PHONE_ICON = (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path
      fill="currentColor"
      d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24 11.4 11.4 0 0 0 3.57.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1.02l-2.2 2.2z"
    />
  </svg>
);

// Night emergency strip above the header on every page.
export function TopStrip() {
  const { emergency, address, phone } = siteConfig;
  return (
    <div className="sos">
      <div className="w">
        <span className="sos-left">
          <a className="sos-phone" href={`tel:${phone.e164}`}>
            {PHONE_ICON}
            <span className="sos-cc">+91&nbsp;</span>
            {phone.display}
          </a>
          <LiveStatus />
          <span className="sos-locwrap">
            <span className="sos-sep" aria-hidden="true">
              ·
            </span>
            <span className="sos-loc">
              {address.building}, {address.unit}, {address.area}
            </span>
          </span>
        </span>
        <span className="sos-right">
          <span className="sos-em">
            Emergency? Call{" "}
            <a href={`tel:${emergency.ambulance}`}>{emergency.ambulance}</a> or{" "}
            <a href={`tel:${emergency.general}`}>{emergency.general}</a>
          </span>
          <span className="sos-tm">
            <span className="sos-sep" aria-hidden="true">
              ·
            </span>
            Crisis:{" "}
            <a href={`tel:${emergency.teleManas}`}>
              Tele-MANAS {emergency.teleManas}
            </a>
          </span>
          <TextSize />
        </span>
      </div>
    </div>
  );
}
