// /faqs/: grouped accordions with jump-link chips, a single FAQPage JSON-LD
// covering every question, EmergencyBox and CtaBand.
import { Inline } from "@/lib/content/inline";
import { CtaBand } from "@/components/ui/CtaBand";
import { EmergencyBox } from "@/components/ui/EmergencyBox";
import { Accent } from "@/components/ui/Accent";
import { parseTextBlocks, type TBlock } from "@/lib/content/text-blocks";
import { renderBlocks, type RenderState } from "./blocks";
import {
  JsonLd,
  graph,
  webSiteNode,
  clinicNode,
  medicalWebPageNode,
  faqPageNode,
} from "@/lib/jsonld";
import type { Doc } from "@/lib/content/load";

export function FaqsTemplate({ doc }: { doc: Doc }) {
  if (doc.kind !== "standard") return null;
  const d = doc.data;
  const blocks = parseTextBlocks(doc.body);
  const h1 = blocks.find((b) => b.t === "h1");

  // Split into the intro lead and h2-headed groups.
  const lead: TBlock[] = [];
  const groups: { id: string; title: string; blocks: TBlock[] }[] = [];
  for (const b of blocks) {
    if (b.t === "h1") continue;
    if (b.t === "h2") groups.push({ id: b.id, title: b.text, blocks: [] });
    else if (groups.length) groups[groups.length - 1].blocks.push(b);
    else lead.push(b);
  }

  const state: RenderState = { cta: false, faqItems: [] };
  const lede = { done: false };
  const leadBody = renderBlocks(lead, { state, lede });
  const groupBodies = groups.map((g) => ({
    ...g,
    body: renderBlocks(g.blocks, { state, lede }),
  }));

  const nodes: object[] = [
    webSiteNode(),
    clinicNode(),
    medicalWebPageNode({
      path: d.url,
      name: d.seoTitle,
      description: d.description,
    }),
  ];
  if (state.faqItems.length) nodes.push(faqPageNode(d.url, state.faqItems));

  return (
    <article className="sec pg">
      <div className="w">
        <JsonLd data={graph(nodes)} />
        <h1 className="h1p">
          <Inline text={h1?.t === "h1" ? h1.text : d.title} />
        </h1>
        <div className="std-body">{leadBody}</div>
        {groups.length ? (
          <nav className="gchips" aria-label="Question groups">
            {groups.map((g) => (
              <a key={g.id} href={`#${g.id}`}>
                {g.title}
              </a>
            ))}
          </nav>
        ) : null}
        {groupBodies.map((g) => (
          <section key={g.id} id={g.id} className="faqgrp">
            <h2 className="h3">{g.title}</h2>
            <div className="std-body">{g.body}</div>
          </section>
        ))}
        <EmergencyBox
          title="When to get help now"
          bullets={[
            "A medical emergency: call 112 or 108, or go to the nearest emergency department",
            "A mental health crisis: call Tele-MANAS 14416 (free, 24x7)",
            "Do not wait for a reply from the clinic",
          ]}
        />
        {!state.cta ? (
          <CtaBand lines={[<Accent key="a">Book a visit.</Accent>]} />
        ) : null}
      </div>
    </article>
  );
}
