import { siteConfig } from "@/lib/site-config";

type Props = {
  title?: string;
  bullets: string[];
  note?: string;
  className?: string;
};

// Alert-coloured emergency box. 112, 108 and Tele-MANAS 14416 as phone tiles.
export function EmergencyBox({
  title = "When to get help now",
  bullets,
  note,
  className = "",
}: Props) {
  const e = siteConfig.emergency;
  const tiles = [
    { n: e.general, label: "Emergency" },
    { n: e.ambulance, label: "Ambulance" },
    { n: e.teleManas, label: "Tele-MANAS, free, 24x7" },
  ];
  return (
    <div className={`urgent${className ? ` ${className}` : ""}`}>
      <div>
        <h2>{title}</h2>
        <ul>
          {bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
        <p className="note">
          {note ?? "We are an outpatient clinic and cannot offer crisis care."}
        </p>
      </div>
      <div className="nums">
        {tiles.map((t) => (
          <a key={t.n} href={`tel:${t.n}`}>
            <b>{t.n}</b>
            <span>{t.label}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
