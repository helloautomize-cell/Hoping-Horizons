import Link from "next/link";
import { Arrow } from "@/components/brand/Arrow";

type Props = {
  variant?: "amber" | "line";
  size?: "default" | "sm";
  href?: string;
  arrow?: boolean;
  external?: boolean;
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
} & Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "children" | "style"
>;

// .btn per source/base.css: pill, amber with ink arrow circle, or line variant.
export function Button({
  variant = "amber",
  size = "default",
  href,
  arrow = variant === "amber",
  external,
  className = "",
  children,
  style,
  ...rest
}: Props) {
  const cls = `btn ${variant === "amber" ? "b-amber" : "b-line"}${size === "sm" ? " b-sm" : ""}${className ? ` ${className}` : ""}`;
  const inner = (
    <>
      {children}
      {arrow ? (
        <span className="ar">
          <Arrow />
        </span>
      ) : null}
    </>
  );
  if (href) {
    if (external)
      return (
        <a
          className={cls}
          href={href}
          style={style}
          target="_blank"
          rel="noopener"
        >
          {inner}
        </a>
      );
    return (
      <Link className={cls} href={href} style={style}>
        {inner}
      </Link>
    );
  }
  return (
    <button className={cls} type="button" style={style} {...rest}>
      {inner}
    </button>
  );
}
