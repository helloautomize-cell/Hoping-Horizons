"use client";

import { siteConfig } from "@/lib/site-config";
import { hoursLine } from "@/lib/hours";
import { useInView } from "@/lib/use-in-view";
import { Button } from "./Button";

type Props = {
  lines: React.ReactNode[]; // heading lines, include <Accent> once
  note?: string; // defaults to the clinic hours line
  bookHref?: string;
  bookLabel?: string;
  className?: string;
};

// Amber CTA band: big heading (one accent), hours line, Book + Call.
export function CtaBand({
  lines,
  note,
  bookHref = "/book/",
  bookLabel = "Book a visit",
  className = "",
}: Props) {
  const [ref, inView] = useInView<HTMLHeadingElement>();
  const p = siteConfig.phone;
  return (
    <div className={`cta${className ? ` ${className}` : ""}`}>
      <h2 ref={ref} className={inView ? "in" : undefined}>
        {lines.map((l, i) => (
          <span className="ln" key={i}>
            <span>{l}</span>
          </span>
        ))}
      </h2>
      <div>
        <p>
          {note ??
            `Call, WhatsApp or book online. Clinic hours: ${hoursLine()}.`}
        </p>
        <div className="acts">
          <Button variant="amber" href={bookHref}>
            {bookLabel}
          </Button>
          <Button variant="line" href={`tel:${p.e164}`} arrow={false}>
            Call {p.display}
          </Button>
        </div>
      </div>
    </div>
  );
}
