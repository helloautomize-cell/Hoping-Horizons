"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { IMAGES, type ImageKey } from "@/lib/images";

// Card for the clinic's psychologists — deliberately NOT the doctor card.
// They are not doctors (never "Dr.", never Physician): 4:5 photo on a solid
// cream panel, focus/approach chips, and a "Read more" disclosure that shows
// the profile text from site-config. Hover eases the photo up 4px and fills
// the chips with the soft surface colour; transitions are disabled under
// prefers-reduced-motion in designed.css.
type Props = {
  name: string;
  title: string;
  languages: string;
  cardLine: string;
  focus: readonly string[];
  approach?: readonly string[];
  image: ImageKey;
  profile: readonly string[];
  meta?: React.ReactNode;
  credential?: string; // qualification and registration, under the title
  className?: string;
};

export function PsychologistCard({
  name,
  title,
  languages,
  cardLine,
  focus,
  approach,
  image,
  profile,
  meta,
  credential,
  className,
}: Props) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const img = IMAGES[image];
  const shown = focus.slice(0, 5);
  const rest = focus.length - shown.length;
  return (
    <article className={`psy${className ? ` ${className}` : ""}`}>
      <figure className="psy-ph">
        <Image
          src={img.src}
          alt={img.alt}
          width={img.width}
          height={img.height}
          sizes="(max-width: 760px) 100vw, 44vw"
          style={{ objectPosition: img.objectPosition }}
        />
      </figure>
      <div className="psy-in">
        <span className="psy-t">{title}</span>
        <h3>{name}</h3>
        {credential ? <p className="psy-cred">{credential}</p> : null}
        <p className="psy-lang">{languages}</p>
        <p className="psy-line">{cardLine}</p>
        <div className="psy-chips">
          {shown.map((f) => (
            <i key={f}>{f}</i>
          ))}
          {rest > 0 ? <i className="m">+{rest}</i> : null}
        </div>
        {approach && approach.length > 0 ? (
          <div className="psy-chips ap">
            {approach.map((a) => (
              <i key={a}>{a}</i>
            ))}
          </div>
        ) : null}
        {meta}
        <button
          type="button"
          className="psy-more"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Read less" : "Read more"}
          <i aria-hidden="true"></i>
        </button>
        <div className="psy-body" id={bodyId} hidden={!open}>
          {profile.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>
    </article>
  );
}
