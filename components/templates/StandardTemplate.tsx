// Text template for the standard pages (online-consultation,
// visiting-from-outside-delhi, quit-smoking): maps the authored markdown to
// Steps, SelfCheck, timeline, FAQ accordions, EmergencyBox, ReviewerBox,
// RelatedLinks and a closing CtaBand. Designed pages never reach this file.
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Inline } from "@/lib/content/inline";
import { CtaBand } from "@/components/ui/CtaBand";
import { EmergencyBox } from "@/components/ui/EmergencyBox";
import { ReviewerBox } from "@/components/ui/ReviewerBox";
import { Accent } from "@/components/ui/Accent";
import { parseTextBlocks } from "@/lib/content/text-blocks";
import { renderBlocks, type RenderState } from "./blocks";
import {
  JsonLd,
  graph,
  webSiteNode,
  clinicNode,
  physicianNode,
  medicalWebPageNode,
  faqPageNode,
} from "@/lib/jsonld";
import type { Doc } from "@/lib/content/load";

const DOCTOR_AVATAR: Record<string, string> = {
  pallavi: "/images/clinic/dr-pallavi-headshot-square.jpg",
  anish: "/images/doctors/avatar-anish.jpg",
};

const HUB_LABEL: Record<string, string> = {
  psychiatry: "Mental health",
  pulmonology: "Lung health",
  shared: "Mind and lungs",
};

export function StandardTemplate({ doc }: { doc: Doc }) {
  if (doc.kind !== "standard" && doc.kind !== "hub") return null;
  const d = doc.data;
  const blocks = parseTextBlocks(doc.body);
  const h1 = blocks.find((b) => b.t === "h1");
  const state: RenderState = { cta: false, faqItems: [] };
  const body = renderBlocks(
    blocks.filter((b) => b.t !== "h1"),
    { state, lede: { done: false } },
  );
  const reviewerDoc =
    d.reviewer && !d.reviewer.includes("CONFIRM")
      ? d.reviewer.includes("anish")
        ? "anish"
        : "pallavi"
      : undefined;
  const medical = Boolean(d.medical);

  const nodes: object[] = [
    webSiteNode(),
    clinicNode(),
    ...(reviewerDoc ? [physicianNode(reviewerDoc)] : []),
    medicalWebPageNode({
      path: d.url,
      name: d.seoTitle,
      description: d.description,
      reviewedBy: reviewerDoc,
      lastReviewed: d.lastReviewed,
    }),
  ];
  if (state.faqItems.length) nodes.push(faqPageNode(d.url, state.faqItems));

  return (
    <article className="sec pg">
      <div className="w">
        <JsonLd data={graph(nodes)} />
        {d.hub ? <Eyebrow>{HUB_LABEL[d.hub] ?? d.hub}</Eyebrow> : null}
        <h1 className="h1p">
          <Inline text={h1?.t === "h1" ? h1.text : d.title} />
        </h1>
        <div className="std-body">{body}</div>
        {reviewerDoc ? (
          <ReviewerBox
            doctor={reviewerDoc}
            avatarSrc={DOCTOR_AVATAR[reviewerDoc]}
            reviewedDate={
              d.lastReviewed && !d.lastReviewed.includes("CONFIRM")
                ? d.lastReviewed
                : undefined
            }
          />
        ) : null}
        {medical ? (
          <EmergencyBox
            bullets={[
              "Thoughts of harming yourself or ending your life",
              "Severe breathlessness, chest pain or bluish lips",
              "A sudden worsening that cannot wait for an appointment",
            ]}
          />
        ) : null}
        {!state.cta ? (
          <CtaBand lines={[<Accent key="a">Book a visit.</Accent>]} />
        ) : null}
      </div>
    </article>
  );
}
