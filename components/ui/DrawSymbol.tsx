"use client";

import { useInView } from "@/lib/use-in-view";

type Props = {
  symbol: "sy-brain" | "sy-lungs";
  viewBox?: string;
  className?: string;
  sw?: number; // --sw stroke width override
  style?: React.CSSProperties; // on the <svg> (sizing, colour)
};

// Line-art symbol whose stroke draws in on scroll (.ill, dashoffset 1 -> 0).
export function DrawSymbol({
  symbol,
  viewBox,
  className = "",
  sw,
  style,
}: Props) {
  const [ref, inView] = useInView<SVGSVGElement>();
  const vb = viewBox ?? (symbol === "sy-lungs" ? "0 0 240 220" : "0 0 240 200");
  return (
    <svg
      ref={ref}
      viewBox={vb}
      className={className}
      style={style}
      aria-hidden="true"
    >
      <use
        href={`#${symbol}`}
        className={["ill", inView ? "in" : ""].join(" ").trim()}
        style={sw ? ({ "--sw": sw } as React.CSSProperties) : undefined}
      />
    </svg>
  );
}
