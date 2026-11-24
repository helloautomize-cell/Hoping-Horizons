// Renders text-blocks (lib/content/text-blocks.ts) onto shared components.
// Used by StandardTemplate, FaqsTemplate, LegalTemplate and the library post.
import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { Inline, plainText } from "@/lib/content/inline";
import { type TBlock, stepParts } from "@/lib/content/text-blocks";
import { getDocBySlug, CONTENT } from "@/lib/content/load";
import { siteConfig } from "@/lib/site-config";
import { Steps } from "@/components/ui/Steps";
import { Faq } from "@/components/ui/Faq";
import { SelfCheck } from "@/components/ui/SelfCheck";
import { EmergencyBox } from "@/components/ui/EmergencyBox";
import { ReviewerBox } from "@/components/ui/ReviewerBox";
import { RelatedLinks } from "@/components/ui/RelatedLinks";
import { CtaBand } from "@/components/ui/CtaBand";
import { Accent } from "@/components/ui/Accent";
import { ConfirmChip } from "@/components/ui/ConfirmChip";

const DEV = process.env.NODE_ENV !== "production";

const DOCTOR_AVATAR: Record<string, string> = {
  pallavi: "/images/clinic/dr-pallavi-headshot-square.jpg",
  anish: "/images/doctors/avatar-anish.jpg",
};

// ---------------------------------------------------------------------------
// rich(): Inline + turns clinic contact details into real links.
// Markdown links [t](u), the clinic phone display, emergency numbers and the
// clinic email become anchors; everything else goes through Inline
// (**bold**, *accent*, [CONFIRM] chips).
// ---------------------------------------------------------------------------

const PHONE_DISPLAY = siteConfig.phone.display.replace(/\s+/g, "\\s?");
const LINKY = new RegExp(
  `(\\[[^\\]]+\\]\\([^)\\s]+\\)|${PHONE_DISPLAY}|\\b(?:112|108|14416)\\b|[\\w.+-]+@hopinghorizonsclinic\\.com)`,
  "g",
);

export function rich(text: string, keyPrefix = "r"): ReactNode {
  return text.split(LINKY).map((seg, i) => {
    if (!seg) return null;
    const k = `${keyPrefix}${i}`;
    const md = seg.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (md) {
      const [, label, href] = md;
      return href.startsWith("/") ? (
        <Link key={k} href={href}>
          {label}
        </Link>
      ) : (
        <a key={k} href={href} target="_blank" rel="noopener">
          {label}
        </a>
      );
    }
    if (new RegExp(`^${PHONE_DISPLAY}$`).test(seg)) {
      return (
        <a key={k} href={`tel:${siteConfig.phone.e164}`}>
          {seg}
        </a>
      );
    }
    if (/^(112|108|14416)$/.test(seg)) {
      return (
        <a key={k} href={`tel:${seg}`}>
          {seg}
        </a>
      );
    }
    if (seg.includes("@")) {
      return (
        <a key={k} href={`mailto:${seg}`}>
          {seg}
        </a>
      );
    }
    return <Inline key={k} text={seg} />;
  });
}

// ---------------------------------------------------------------------------
// Meta helpers
// ---------------------------------------------------------------------------

/** "Dr. Anish Kumar"/"Dr. Pallavi Rajhans" mention -> config key. */
function doctorsIn(text: string): ("pallavi" | "anish")[] {
  const out: ("pallavi" | "anish")[] = [];
  if (/anish/i.test(text)) out.push("anish");
  if (/pallavi/i.test(text)) out.push("pallavi");
  return out;
}

/** Reviewed-by meta -> "Last reviewed X" date or undefined (CONFIRM). */
function reviewedDate(text: string): string | undefined {
  const m = text.match(/Last reviewed\s+(.+)$/);
  if (!m) return undefined;
  const v = m[1].trim();
  return v.includes("CONFIRM") || v === "[CONFIRM]" ? undefined : v;
}

function typeOf(url: string): string | undefined {
  const d = getDocBySlug(url);
  if (!d) return undefined;
  if (d.kind === "page")
    return d.data.hub === "psychiatry"
      ? "Mental health"
      : d.data.hub === "pulmonology"
        ? "Lung health"
        : "Mind and lungs";
  if (d.kind === "legal") return "Policy";
  return undefined;
}

/** "Related: A · B · C" -> RelatedLinks items resolved by doc title. */
export function relatedItems(text: string) {
  const items: { href: string; label: string; type?: string }[] = [];
  const leftover: string[] = [];
  for (const name of text
    .split("·")
    .map((s) => s.trim())
    .filter(Boolean)) {
    const doc = CONTENT.find(
      (d) => d.data.title.toLowerCase() === name.toLowerCase(),
    );
    if (doc)
      items.push({
        href: doc.data.url,
        label: doc.data.title,
        type: typeOf(doc.data.url),
      });
    else leftover.push(name);
  }
  return { items, leftover };
}

/** CtaBand heading lines from text that may hold one *accent*. */
export function ctaLines(heading: string): ReactNode[] {
  const m = heading.match(/^(.*?)\*([^*]+)\*(.*)$/);
  if (!m) return [<Inline key="h" text={heading} />];
  const lines: ReactNode[] = [];
  if (m[1].trim()) lines.push(<Inline key="a" text={m[1].trim()} />);
  lines.push(<Accent key="b">{m[2]}</Accent>);
  if (m[3].trim()) lines.push(<Inline key="c" text={m[3].trim()} />);
  return lines;
}

/** "CTA: One plan for *lungs and mind.* Book with both doctors · Call 93106 31121" */
export function parseCtaMeta(text: string) {
  const m = text.match(/^(.*?)\s*(Book\b[^·]*?)\s*·\s*Call\s+(.+)$/);
  if (m) return { heading: m[1].trim(), bookLabel: m[2].trim() };
  return { heading: "", bookLabel: "Book a visit" };
}

/** "Book a visit · Call 93106 31121" -> label for the band. */
export function parseCtaLine(text: string) {
  const m = text.match(/^(Book\b[^·]*?)\s*·\s*Call\b/);
  return m ? m[1].trim() : "Book a visit";
}

// ---------------------------------------------------------------------------
// renderBlocks
// ---------------------------------------------------------------------------

export type RenderState = {
  cta: boolean; // a CtaBand was emitted (templates add a default otherwise)
  faqItems: { q: string; a: string }[]; // collected for FAQPage JSON-LD
};

type Opts = {
  legal?: boolean; // numbered lists stay plain <ol>, no self-check widgets
  state?: RenderState;
  lede?: { done: boolean }; // first paragraph gets .lede
};

export function renderBlocks(blocks: TBlock[], opts: Opts = {}): ReactNode {
  const state = opts.state ?? { cta: false, faqItems: [] };
  const lede = opts.lede ?? { done: false };
  return blocks.map((b, i) => {
    const k = `b${i}`;
    switch (b.t) {
      case "h1":
        return null; // templates render the h1 themselves (with accent)
      case "h2":
        return (
          <h2 key={k} id={b.id} className="h3 std-h2">
            <Inline text={b.text} />
          </h2>
        );
      case "p": {
        if (!DEV && !plainText(b.text)) return null;
        const cls = !lede.done ? "lede" : undefined;
        lede.done = true;
        return (
          <p key={k} className={cls}>
            {rich(b.text, `${k}p`)}
          </p>
        );
      }
      case "ul":
        return (
          <ul key={k}>
            {b.items.map((it, j) => (
              <li key={j}>{rich(it, `${k}u${j}`)}</li>
            ))}
          </ul>
        );
      case "ol":
        if (opts.legal)
          return (
            <ol key={k}>
              {b.items.map((it, j) => (
                <li key={j}>{rich(it, `${k}o${j}`)}</li>
              ))}
            </ol>
          );
        return (
          <Steps
            key={k}
            items={b.items.map((it) => {
              const s = stepParts(it);
              return {
                title: s.title ? (
                  <Inline text={s.title} />
                ) : (
                  <Inline text={s.body} />
                ),
                body: s.title ? rich(s.body, `${k}s`) : "",
              };
            })}
          />
        );
      case "timeline":
        return (
          <Steps
            key={k}
            className="steps-tl"
            items={b.items.map((it) => ({
              title: <Inline text={it.lead} />,
              body: rich(it.body, `${k}t`),
            }))}
          />
        );
      case "faq": {
        const items = b.items.map((f, j) => {
          const aText = plainText(f.a);
          if (aText) state.faqItems.push({ q: plainText(f.q), a: aText });
          return {
            q: f.q,
            a: f.a
              .split("\n\n")
              .map((para, pj) => (
                <p key={pj}>{rich(para, `${k}f${j}p${pj}`)}</p>
              )),
            aText,
          };
        });
        return <Faq key={k} items={items} withJsonLd={false} />;
      }
      case "selfcheck":
        return (
          <Fragment key={k}>
            {b.lede ? <p>{rich(b.lede, `${k}sc`)}</p> : null}
            <SelfCheck
              questions={b.questions}
              bands={b.bands.map((band) => ({
                min: band.min,
                title: band.title,
                body: band.body,
                showCta: band.cta,
              }))}
              cta={{ href: "/book/", label: "Book a quit plan" }}
              note={plainText(b.note) || undefined}
            />
            {DEV && b.note.includes("CONFIRM") ? (
              <p className="chk-flags">
                {(b.note.match(/\[CONFIRM(?::[^\]]*)?\]/g) ?? []).map(
                  (c, j) => (
                    <ConfirmChip key={j}>
                      {c.replace(/^\[CONFIRM:?\s?/, "").replace(/\]$/, "") ||
                        "needs clinic confirmation"}
                    </ConfirmChip>
                  ),
                )}
              </p>
            ) : null}
          </Fragment>
        );
      case "table":
        return (
          <div key={k} className="tblwrap">
            <table>
              <thead>
                <tr>
                  {b.cols.map((c, j) => (
                    <th key={j}>{rich(c, `${k}th${j}`)}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, ri) => (
                  <tr key={ri}>
                    {r.map((c, ci) =>
                      ci === 0 ? (
                        <th key={ci} scope="row">
                          {rich(c, `${k}r${ri}c${ci}`)}
                        </th>
                      ) : (
                        <td key={ci}>{rich(c, `${k}r${ri}c${ci}`)}</td>
                      ),
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case "emergency":
        return <EmergencyBox key={k} bullets={b.items} />;
      case "meta":
        switch (b.name) {
          case "reviewed": {
            const docs = doctorsIn(b.text);
            if (!docs.length) return null;
            return (
              <div key={k} className="rrow">
                {docs.map((doc) => (
                  <ReviewerBox
                    key={doc}
                    doctor={doc}
                    avatarSrc={DOCTOR_AVATAR[doc]}
                    reviewedDate={reviewedDate(b.text)}
                  />
                ))}
              </div>
            );
          }
          case "related": {
            const { items, leftover } = relatedItems(b.text);
            if (!items.length && !leftover.length) return null;
            return (
              <Fragment key={k}>
                <h2 className="h3 std-h2">Related</h2>
                {items.length ? <RelatedLinks items={items} /> : null}
                {leftover.length ? (
                  <p>
                    {leftover.map((s, j) => (
                      <Fragment key={j}>{rich(s, `${k}l${j}`)}</Fragment>
                    ))}
                  </p>
                ) : null}
              </Fragment>
            );
          }
          case "cta": {
            const c = parseCtaMeta(b.text);
            state.cta = true;
            return (
              <CtaBand
                key={k}
                lines={
                  c.heading
                    ? ctaLines(c.heading)
                    : [<Inline key="h" text="Book a visit." />]
                }
                bookLabel={c.bookLabel}
              />
            );
          }
          case "ctaLine": {
            const label = parseCtaLine(b.text);
            state.cta = true;
            return (
              <CtaBand
                key={k}
                lines={[<Inline key="h" text={`${label}.`} />]}
                bookLabel={label}
              />
            );
          }
        }
        return null;
    }
  });
}
