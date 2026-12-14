"use client";

import { useInView } from "@/lib/use-in-view";

type Props = {
  as?: keyof HTMLElementTagNameMap;
  delay?: 0 | 1 | 2 | 3;
  className?: string;
  children: React.ReactNode;
  id?: string;
};

// .rv reveal: fades up 26px once in view. Without JS content stays visible
// (the .js class on <html> gates the hidden state).
export function Reveal({
  as: Tag = "div",
  delay = 0,
  className = "",
  children,
  id,
}: Props) {
  const [ref, inView] = useInView<HTMLElement>();
  const El = Tag as React.ElementType;
  return (
    <El
      id={id}
      ref={ref}
      className={["rv", delay ? `d${delay}` : "", inView ? "in" : "", className]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </El>
  );
}
