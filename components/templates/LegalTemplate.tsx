// Legal/policy pages: sticky left table of contents on desktop, last-updated
// line from siteConfig.legalLastUpdated, print-friendly layout.
import { ConfirmChip } from "@/components/ui/ConfirmChip";
import { CtaBand } from "@/components/ui/CtaBand";
import { Accent } from "@/components/ui/Accent";
import { Inline } from "@/lib/content/inline";
import { parseTextBlocks, type TBlock } from "@/lib/content/text-blocks";
import { renderBlocks } from "./blocks";
import { siteConfig } from "@/lib/site-config";
import {
  JsonLd,
  graph,
  webSiteNode,
  clinicNode,
  medicalWebPageNode,
} from "@/lib/jsonld";
import type { Doc } from "@/lib/content/load";

const DEV = process.env.NODE_ENV !== "production";

export function LegalTemplate({ doc }: { doc: Doc }) {
  if (doc.kind !== "legal") return null;
  const d = doc.data;
  const blocks = parseTextBlocks(doc.body);
  const h1 = blocks.find((b) => b.t === "h1");
  const toc = blocks.filter(
    (b): b is Extract<TBlock, { t: "h2" }> => b.t === "h2",
  );
  // The file's own "Last updated: ..." line is rendered by the header below.
  const body = blocks.filter(
    (b) => b.t !== "h1" && !(b.t === "p" && /^Last updated:/.test(b.text)),
  );
  const lastUpdated =
    d.lastUpdated && !d.lastUpdated.includes("CONFIRM")
      ? d.lastUpdated
      : !siteConfig.legalLastUpdated.includes("CONFIRM")
        ? siteConfig.legalLastUpdated
        : null;

  return (
    <article className="sec pg legal">
      <div className="w legal-g">
        <JsonLd
          data={graph([
            webSiteNode(),
            clinicNode(),
            medicalWebPageNode({
              path: d.url,
              name: d.seoTitle,
              description: d.description,
            }),
          ])}
        />
        {toc.length ? (
          <aside className="ltoc">
            <nav aria-label="On this page">
              <small>On this page</small>
              {toc.map((b) => (
                <a key={b.id} href={`#${b.id}`}>
                  {b.text}
                </a>
              ))}
            </nav>
          </aside>
        ) : null}
        <div className="legal-body">
          <h1 className="h1p">
            <Inline text={h1?.t === "h1" ? h1.text : d.title} />
          </h1>
          {lastUpdated || DEV ? (
            <p className="lib-meta">
              Last updated: {lastUpdated ?? <ConfirmChip>date</ConfirmChip>}
            </p>
          ) : null}
          <div className="std-body">
            {renderBlocks(body, { legal: true, lede: { done: true } })}
          </div>
        </div>
      </div>
      <div className="w">
        <CtaBand lines={[<Accent key="a">Book a visit.</Accent>]} />
      </div>
    </article>
  );
}
