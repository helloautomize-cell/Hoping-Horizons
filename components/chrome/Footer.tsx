import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { siteConfig } from "@/lib/site-config";
import { hoursGroups, closedDays } from "@/lib/hours";
import { FOOTER_COLS } from "@/lib/nav";
import { ObfuscatedEmail } from "./ObfuscatedEmail";
import { CookieSettingsButton } from "./CookieSettingsButton";
import { Year } from "./Year";
import { SocialLinks } from "@/components/ui/SocialLinks";

export function Footer() {
  const { address, phone, emergency } = siteConfig;
  return (
    <footer>
      <div className="w">
        <div className="fg">
          <div className="fbrand">
            <Link
              className="flogo"
              href="/"
              aria-label="Hoping Horizons Clinic home"
            >
              <Logo variant="white" />
            </Link>
            <p className="faddr">
              {address.building}, {address.unit}
              <br />
              {address.area}, {address.city}
              <br />
              {address.state} {address.pin}
            </p>
            <p className="faddr ftowns">
              Easy to reach from Kalkaji, Nehru Place, Govindpuri, Greater
              Kailash, Lajpat Nagar and across Delhi NCR.
            </p>
            <ul className="fhours" aria-label="Clinic hours">
              {hoursGroups().map((g) => (
                <li key={g.days}>
                  <span className="day">{g.days}</span>
                  <span className="hrs">{g.text.replace(" and ", ", ")}</span>
                </li>
              ))}
              {closedDays().map((d) => (
                <li key={d}>
                  <span className="day">{d}</span>
                  <span className="hrs">Closed</span>
                </li>
              ))}
            </ul>
            <p className="faddr fappt">
              Dr. Anish Kumar (pulmonology): on appointment basis only
            </p>
            <div className="fcontact">
              <a href={`tel:${phone.e164}`}>{phone.display}</a>
              <ObfuscatedEmail />
              <a href={address.mapsUrl} target="_blank" rel="noopener">
                Get directions
              </a>
            </div>
            <SocialLinks />
          </div>
          {FOOTER_COLS.map((col) => (
            <div key={col.title}>
              <span className="nav-h">{col.title}</span>
              <ul className="fl">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="fem">
          In an emergency call{" "}
          <a href={`tel:${emergency.general}`}>{emergency.general}</a> or an
          ambulance on{" "}
          <a href={`tel:${emergency.ambulance}`}>{emergency.ambulance}</a>.
          Mental health crisis:{" "}
          <a href={`tel:${emergency.teleManas}`}>
            Tele-MANAS {emergency.teleManas}
          </a>
          , free, 24x7.
        </p>
        <div className="fb">
          <div className="fb-legal">
            <span>
              © <Year /> {siteConfig.name}
            </span>
            <p className="fcredit">
              Powered by{" "}
              <a
                href={siteConfig.agency.url}
                target="_blank"
                rel="noopener nofollow"
              >
                {siteConfig.agency.name}
              </a>
            </p>
          </div>
          <span className="fdisc">
            Information on this site is for education and does not replace a
            consultation.
          </span>
          <CookieSettingsButton className="cookie-link" />
        </div>
      </div>
    </footer>
  );
}
