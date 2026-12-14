import { siteConfig } from "@/lib/site-config";
import { SocialIcon } from "./SocialIcon";

type Key = keyof typeof siteConfig.socialProfiles;

// Icon links to the official profiles. Opens in a new tab; no follower
// counts, no live feeds. `only` narrows the set (doctor page: Instagram
// first). `labels` shows the platform name beside each icon.
export function SocialLinks({
  className = "",
  only,
  labels = false,
  size = 20,
}: {
  className?: string;
  only?: Key[];
  labels?: boolean;
  size?: number;
}) {
  const keys = only ?? (Object.keys(siteConfig.socialProfiles) as Key[]);
  return (
    <ul className={["soc", className].join(" ").trim()}>
      {keys.map((k) => {
        const p = siteConfig.socialProfiles[k];
        const who =
          p.owner === "pallavi" ? "Dr. Pallavi Rajhans" : siteConfig.name;
        return (
          <li key={k}>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${who} on ${p.label} (opens in a new tab)`}
            >
              <SocialIcon name={k} size={size} />
              {labels ? <span>{p.label}</span> : null}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
