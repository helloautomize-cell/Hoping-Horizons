"use client";

import { useInView } from "@/lib/use-in-view";

type Variant = "h1h" | "h1p" | "h2" | "h3";

type Props = {
  variant?: Variant;
  lines: React.ReactNode[];
  className?: string;
  id?: string;
};

// Headings whose lines reveal one by one (.ln > span). The element gets "in"
// when scrolled into view; without JS the text is fully visible.
export function Heading({ variant = "h2", lines, className = "", id }: Props) {
  const [ref, inView] = useInView<HTMLHeadingElement>();
  const Tag = (variant === "h3" ? "h3" : variant === "h2" ? "h2" : "h1") as
    "h1" | "h2" | "h3";
  return (
    <Tag
      id={id}
      ref={ref}
      className={[variant, inView ? "in" : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      {lines.map((l, i) => (
        <span className="ln" key={i}>
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  );
}

export function H1(
  props: Omit<Props, "variant"> & { variant?: "h1h" | "h1p" },
) {
  return (
    <Heading
      variant={props.variant ?? "h1p"}
      lines={props.lines}
      className={props.className}
      id={props.id}
    />
  );
}

export function H2(props: Omit<Props, "variant">) {
  return <Heading variant="h2" {...props} />;
}
