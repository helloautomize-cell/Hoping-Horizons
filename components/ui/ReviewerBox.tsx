import Image from "next/image";
import { siteConfig } from "@/lib/site-config";
import { ConfirmChip } from "./ConfirmChip";
import { Button } from "./Button";

type Source = { org: string; title: string; year?: number; url?: string };

type Props = {
  doctor?: keyof typeof siteConfig.doctors;
  avatarSrc: string;
  reviewedDate?: string; // omit while unconfirmed -> shows a CONFIRM chip in dev
  extra?: string; // appended to the credentials line
  sources?: Source[]; // guideline references listed under the reviewer line
  className?: string;
};

// "Written and medically reviewed by" box: avatar, name, training, last-reviewed date,
// profile link, optional Sources list.
export function ReviewerBox({
  doctor = "pallavi",
  avatarSrc,
  reviewedDate,
  extra,
  sources,
  className = "",
}: Props) {
  const d = siteConfig.doctors[doctor];
  return (
    <div className={`rbox${className ? ` ${className}` : ""}`}>
      <Image src={avatarSrc} alt={d.name} width={84} height={84} />
      <div>
        <small>Written and medically reviewed by</small>
        <b>{d.name}</b>
        <p>
          {d.credentials}
          {typeof d.registration === "object" &&
          !d.registration.number.includes("CONFIRM")
            ? ` · DMC Reg. No. ${d.registration.number}`
            : ""}
          {extra ? ` · ${extra}` : ""}
          {reviewedDate || process.env.NODE_ENV !== "production" ? (
            <>
              {" "}
              · Last reviewed {reviewedDate ?? <ConfirmChip>date</ConfirmChip>}
            </>
          ) : null}
        </p>
        {sources && sources.length > 0 ? (
          <div className="rbox-src">
            <small>Sources</small>
            <ul>
              {sources.map((s, i) => (
                <li key={i}>
                  {s.org}:{" "}
                  {s.url ? (
                    <a href={s.url} rel="noopener">
                      {s.title}
                    </a>
                  ) : (
                    s.title
                  )}
                  {s.year ? ` (${s.year})` : ""}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <Button variant="line" href={`/doctors/${d.slug}/`} arrow={false}>
        About {d.short}
      </Button>
    </div>
  );
}
