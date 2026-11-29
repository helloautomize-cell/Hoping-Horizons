"use client";

import Image from "next/image";
import { useInView } from "@/lib/use-in-view";

type Props = {
  src: string;
  alt: string;
  variant?: "stage" | "simple";
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgStyle?: React.CSSProperties;
};

// Photo in an arch frame. "stage" = sand panel + rising amber sun + dashed
// ring + ground lines (hub heroes). "simple" = bare arch + sun disc (inner
// pages, per the Anxiety preview).
export function ArchPhoto({
  src,
  alt,
  variant = "simple",
  sizes = "(max-width: 1100px) 100vw, 580px",
  priority,
  className = "",
  imgStyle,
}: Props) {
  const [ref, inView] = useInView<HTMLDivElement>();
  if (variant === "stage") {
    return (
      <div
        ref={ref}
        className={["ap", inView ? "in" : "", className ?? ""].join(" ").trim()}
      >
        <div className="ap-stage">
          <div className="ap-sun" aria-hidden="true" />
          <div className="ap-ring" aria-hidden="true" />
          <div className="ap-ground" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="ap-arch">
            <Image
              src={src}
              alt={alt}
              fill
              sizes={sizes}
              priority={priority}
              style={imgStyle}
            />
          </div>
        </div>
      </div>
    );
  }
  return (
    <div
      ref={ref}
      className={["ap-simple", inView ? "in" : "", className ?? ""]
        .join(" ")
        .trim()}
    >
      <div className="sun" aria-hidden="true" />
      <div className="frame">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          style={imgStyle}
        />
      </div>
    </div>
  );
}
