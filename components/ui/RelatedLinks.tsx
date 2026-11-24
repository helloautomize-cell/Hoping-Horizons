import Link from "next/link";
import { Arrow } from "@/components/brand/Arrow";

type Item = { href: string; label: string; type?: string };

// 2 to 4 pill links with a type label and the arrow.
export function RelatedLinks({
  items,
  className = "",
}: {
  items: Item[];
  className?: string;
}) {
  return (
    <div className={`rel${className ? ` ${className}` : ""}`}>
      {items.map((l) => (
        <Link key={l.label} href={l.href}>
          <span>
            {l.label}
            {l.type ? <small>{l.type}</small> : null}
          </span>
          <Arrow />
        </Link>
      ))}
    </div>
  );
}
