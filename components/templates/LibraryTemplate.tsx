// Health library: index shows topic filter chips and cover cards; a post is
// an article column (~68ch) with a structured byline, In brief box, tables,
// FAQ accordion, reviewer box, related links and BlogPosting JSON-LD.
import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Accent } from "@/components/ui/Accent";
import { CtaBand } from "@/components/ui/CtaBand";
import { ConfirmChip } from "@/components/ui/ConfirmChip";
import { Inline } from "@/lib/content/inline";
import {
  parseTextBlocks,
  fmtDate,
  type TBlock,
} from "@/lib/content/text-blocks";
import { renderBlocks, type RenderState } from "./blocks";
import {
  LibraryBrowser,
  type LibraryCardPost,
} from "@/components/library/LibraryBrowser";
import { PageToc } from "@/components/ui/PageToc";
import { FeelIcon } from "@/components/ui/FeelIcon";
import "@/app/answers.css";
import { siteConfig } from "@/lib/site-config";
import { getDocsByKind, type Doc } from "@/lib/content/load";

const DEV = process.env.NODE_ENV !== "production";
import {
  JsonLd,
  graph,
  webSiteNode,
  clinicNode,
  physicianNode,
  medicalWebPageNode,
  blogPostingNode,
  faqPageNode,
} from "@/lib/jsonld";

// renderBlocks has no h3 case; guide pages emit h3 blocks (sub-headings),
// so render those here and hand every other run to renderBlocks.
function renderWithH3(
  blocks: TBlock[],
  opts: Parameters<typeof renderBlocks>[1],
) {
  const out: ReactNode[] = [];
  let run: TBlock[] = [];
  const flush = () => {
    if (run.length) {
      out.push(
        <Fragment key={`r${out.length}`}>{renderBlocks(run, opts)}</Fragment>,
      );
      run = [];
    }
  };
  for (const b of blocks) {
    if (b.t === "h3") {
      flush();
      out.push(
        <h3 key={`h${out.length}`} id={b.id}>
          <Inline text={b.text} />
        </h3>,
      );
    } else run.push(b);
  }
  flush();
  return out;
}

function doctorKey(slug: string): "pallavi" | "anish" | undefined {
  for (const [k, d] of Object.entries(siteConfig.doctors)) {
    if (d.slug === slug) return k as "pallavi" | "anish";
  }
  return undefined;
}

export function LibraryIndexTemplate({ doc }: { doc: Doc }) {
  if (doc.kind !== "library-index") return null;
  const d = doc.data;
  const blocks = parseTextBlocks(doc.body);
  const h1 = blocks.find((b) => b.t === "h1");
  const lead = blocks.filter((b) => b.t === "p").slice(0, 1); // intro line
  const articlesH2 = blocks.find(
    (b) => b.t === "h2" && /articles|answers|guides/i.test(b.text),
  );

  const posts = getDocsByKind("library-post")
    .filter((p) => p.data.section === d.section)
    .sort((a, b) => (a.data.datePublished < b.data.datePublished ? 1 : -1))
    .map((p): LibraryCardPost => {
      const key = doctorKey(p.data.author);
      const who = key ? siteConfig.doctors[key].name : p.data.author;
      const updated =
        p.data.dateModified && !String(p.data.dateModified).includes("CONFIRM")
          ? `, updated ${fmtDate(String(p.data.dateModified))}`
          : "";
      return {
        url: p.data.url,
        title: p.data.title,
        category: p.data.category,
        icon: p.data.icon,
        byline:
          `Written by ${who} · ${fmtDate(p.data.datePublished)}${updated} · ${p.data.readingTime ?? ""}`.replace(
            / · $/,
            "",
          ),
      };
    });

  return (
    <article className="sec pg">
      <div className="w">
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
        <h1 className="h1p">
          <Inline text={h1?.t === "h1" ? h1.text : d.title} />
        </h1>
        <div className="std-body">
          {renderBlocks(lead, { lede: { done: false } })}
        </div>
        {articlesH2 && articlesH2.t === "h2" ? (
          <h2 className="h3 std-h2 lib-articles-h">{articlesH2.text}</h2>
        ) : null}
        <LibraryBrowser posts={posts} />
        <CtaBand lines={[<Accent key="a">Book a visit.</Accent>]} />
      </div>
    </article>
  );
}

export function LibraryPostTemplate({ doc }: { doc: Doc }) {
  if (doc.kind !== "library-post") return null;
  const d = doc.data;
  const blocks = parseTextBlocks(doc.body, { h3: Boolean(d.section) });
  const h1 = blocks.find((b) => b.t === "h1");
  const authorKey = doctorKey(d.author) ?? "pallavi";
  const author = siteConfig.doctors[authorKey];
  const modified =
    d.dateModified && !String(d.dateModified).includes("CONFIRM")
      ? String(d.dateModified)
      : null;

  // Drop the authored byline paragraph (rendered as structured meta below).
  const body = blocks.filter(
    (b) => b.t !== "h1" && !(b.t === "p" && /^By Dr\./.test(b.text)),
  );

  // "## In brief" + its list -> the boxed summary.
  const briefIdx = body.findIndex((b) => b.t === "h2" && b.text === "In brief");
  let before: TBlock[] = [];
  let brief: TBlock[] = [];
  let after: TBlock[] = body;
  if (briefIdx >= 0 && body[briefIdx + 1]?.t === "ul") {
    before = body.slice(0, briefIdx);
    brief = [body[briefIdx + 1]];
    after = body.slice(briefIdx + 2);
  }

  const state: RenderState = { cta: false, faqItems: [] };
  const lede = { done: true }; // the meta line replaces the lede
  const bodyBefore = renderWithH3(before, { state, lede });
  // "## References" onward renders as a plain numbered list, not step cards.
  const refIdx = after.findIndex((b) => b.t === "h2" && b.text === "References");
  const main = refIdx >= 0 ? after.slice(0, refIdx) : after;
  const refs = refIdx >= 0 ? after.slice(refIdx) : [];
  const bodyAfter = renderWithH3(main, { state, lede });
  const bodyRefs = refs.length
    ? renderBlocks(refs, { state, lede, legal: true })
    : null;

  // Answers and Patient guides get an "On this page" rail beside the article.
  const isAnswer = Boolean(d.section);
  const toc = isAnswer
    ? body
        .filter(
          (b): b is Extract<TBlock, { t: "h2" }> =>
            b.t === "h2" &&
            ![
              "In brief",
              "Medical disclaimer",
              "Related reading",
              "Key takeaways",
              "Next steps",
            ].includes(b.text),
        )
        .map((b) => ({ id: b.id, label: b.text }))
    : [];

  const nodes: object[] = [
    webSiteNode(),
    clinicNode(),
    physicianNode(authorKey),
    medicalWebPageNode({
      path: d.url,
      name: d.seoTitle,
      description: d.description,
      reviewedBy: doctorKey(d.reviewer) ?? authorKey,
    }),
    blogPostingNode({
      path: d.url,
      headline: d.title,
      description: d.description,
      datePublished: d.datePublished,
      dateModified: modified ?? undefined,
      author: authorKey,
      reviewedBy: doctorKey(d.reviewer) ?? authorKey,
    }),
  ];
  if (state.faqItems.length) nodes.push(faqPageNode(d.url, state.faqItems));

  return (
    <article className="sec pg">
      <div className="w">
        <div className={isAnswer ? "ans-cols" : undefined}>
        <div className="lib-col">
          {d.icon ? (
            <div className="guide-ico">
              <FeelIcon icon={d.icon} />
            </div>
          ) : null}
          <Eyebrow>{d.topic ?? d.category}</Eyebrow>
          <h1 className="h1p lib-h1">
            <Inline text={h1?.t === "h1" ? h1.text : d.title} />
          </h1>
          <p className="lib-meta">
            <span>
              By <Link href={`/doctors/${author.slug}/`}>{author.name}</Link>
              {author.credentials ? `, ${author.credentials}` : ""}
            </span>
            <span>Published {fmtDate(d.datePublished)}</span>
            {modified || DEV ? (
              <span>
                Updated{" "}
                {modified ? fmtDate(modified) : <ConfirmChip>date</ConfirmChip>}
              </span>
            ) : null}
            {d.readingTime ? <span>{d.readingTime}</span> : null}
          </p>
          <div className="std-body">
            {bodyBefore}
            {brief.length && brief[0].t === "ul" ? (
              <div className="inbrief">
                <small>In brief</small>
                <ul>
                  {brief[0].items.map((it, j) => (
                    <li key={j}>
                      <Inline text={it} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {bodyAfter}
            {bodyRefs}
          </div>
        </div>
        {isAnswer ? (
          <aside className="ans-side">
            <PageToc items={toc} />
            <div className="ans-book">
              <small>Talk to {author.name}</small>
              <p>Hoping Horizons Clinic, Doctors Plaza, F39, East of Kailash.</p>
              <Link href="/book/">Book a visit</Link>
              <a href="tel:+919310631121">Call 93106 31121</a>
            </div>
          </aside>
        ) : null}
        </div>
        <CtaBand lines={[<Accent key="a">Book a visit.</Accent>]} />
        <JsonLd data={graph(nodes)} />
      </div>
    </article>
  );
}
