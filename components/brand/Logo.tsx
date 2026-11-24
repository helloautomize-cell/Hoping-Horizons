import { LOGO_FULL, LOGO_MARK, LOGO_WHITE } from "@/lib/brand";

type Props = {
  variant?: "full" | "mark" | "white";
  className?: string;
  style?: React.CSSProperties;
};

// The logo SVGs are inlined byte-for-byte. Never alter them.
export function Logo({ variant = "full", className, style }: Props) {
  const svg =
    variant === "mark"
      ? LOGO_MARK
      : variant === "white"
        ? LOGO_WHITE
        : LOGO_FULL;
  return (
    <span
      className={className}
      style={{ display: "inline-block", ...style }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
