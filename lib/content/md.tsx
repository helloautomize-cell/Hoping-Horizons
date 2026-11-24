import type { ReactNode } from "react";
import Link from "next/link";
import { Inline } from "./inline";

// Minimal block renderer for standard/legal/library markdown bodies:
// ## h2, ### h3, paragraphs, "- " lists, "1." lists, [text](url) links.

const LINK_RE = /\[([^\]]+)\]\(([^)]+)\)/g;

function withLinks(text: ReactNode | string, keyPrefix: string): ReactNode {
  if (typeof text !== "string") return text;
  const parts = text.split(LINK_RE);
  const out: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    if (parts[i])
      out.push(<Inline key={`${keyPrefix}-t${i}`} text={parts[i]} />);
    const label = parts[i + 1];
    const href = parts[i + 2];
    if (label && href) {
      out.push(
        href.startsWith("/") ? (
          <Link key={`${keyPrefix}-l${i}`} href={href}>
            {label}
          </Link>
        ) : (
          <a key={`${keyPrefix}-l${i}`} href={href} rel="noopener noreferrer">
            {label}
          </a>
        ),
      );
    }
  }
  return out;
}

export function MdBody({ body }: { body: string }) {
  const blocks: ReactNode[] = [];
  const lines = body.split(/\r?\n/);
  let i = 0;
  let k = 0;
  while (i < lines.length) {
    const line = lines[i];
    const t = line.trim();
    if (!t) {
      i++;
      continue;
    }
    if (t.startsWith("# ")) {
      // Single h1 duplicates the template's own h1 — skip.
      i++;
      continue;
    }
    const h = t.match(/^(#{2,3})\s+(.+)$/);
    if (h) {
      const Tag = h[1].length === 2 ? "h2" : "h3";
      blocks.push(
        <Tag key={k++}>
          <Inline text={h[2]} />
        </Tag>,
      );
      i++;
      continue;
    }
    if (t.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith("- ")) {
        items.push(lines[i].trim().slice(2));
        i++;
      }
      blocks.push(
        <ul key={k++}>
          {items.map((it, j) => (
            <li key={j}>{withLinks(it, `u${k}-${j}`)}</li>
          ))}
        </ul>,
      );
      continue;
    }
    if (/^\d+\.\s/.test(t)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s*/, ""));
        i++;
      }
      blocks.push(
        <ol key={k++}>
          {items.map((it, j) => (
            <li key={j}>{withLinks(it, `o${k}-${j}`)}</li>
          ))}
        </ol>,
      );
      continue;
    }
    // paragraph: collect until blank line
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith("#") &&
      !lines[i].trim().startsWith("- ")
    ) {
      para.push(lines[i].trim());
      i++;
    }
    blocks.push(<p key={k++}>{withLinks(para.join(" "), `p${k}`)}</p>);
  }
  return <>{blocks}</>;
}
