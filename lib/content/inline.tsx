import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { Accent } from "@/components/ui/Accent";
import { ConfirmChip } from "@/components/ui/ConfirmChip";

const DEV = process.env.NODE_ENV !== "production";

const LINK = /^\[([^\]]+)\]\((\/[^)\s]+)\)$/;

/**
 * Renders inline markdown-ish text:
 *   **bold**          -> <strong>
 *   *accent*          -> Instrument Serif italic (Accent)
 *   [text](/path/)    -> internal link (next/link)
 *   [CONFIRM: why]    -> yellow chip in dev, nothing in production
 *   [CONFIRM]         -> same
 */
export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = [];
  const re =
    /(\[[^\]]+\]\(\/[^)\s]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|\[CONFIRM(?::[^\]]*)?\])/g;
  const parts = text.split(re);
  parts.forEach((p, i) => {
    if (!p) return;
    const link = p.match(LINK);
    if (link) {
      out.push(
        <Link key={i} href={link[2]}>
          {link[1]}
        </Link>,
      );
    } else if (p.startsWith("**") && p.endsWith("**")) {
      out.push(<strong key={i}>{p.slice(2, -2)}</strong>);
    } else if (p.startsWith("[CONFIRM")) {
      const why = p.slice(8, -1).replace(/^:\s*/, "").trim();
      if (DEV)
        out.push(
          <ConfirmChip key={i}>
            {why || "needs clinic confirmation"}
          </ConfirmChip>,
        );
    } else if (p.startsWith("*") && p.endsWith("*") && p.length > 2) {
      out.push(<Accent key={i}>{p.slice(1, -1)}</Accent>);
    } else {
      out.push(<Fragment key={i}>{p}</Fragment>);
    }
  });
  return <>{out}</>;
}

/** Plain-text version: strips links, ** and * markers, removes CONFIRM tokens. */
export function plainText(text: string): string {
  return text
    .replace(/\[CONFIRM(?::[^\]]*)?\]/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export const toPlainText = plainText;
