import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CONTENT, getDoc, type Doc } from "@/lib/content/load";
import { messagesForErrorParam } from "@/lib/booking";
import { OG_SIZE } from "@/lib/og";
import { siteConfig } from "@/lib/site-config";
import { Breadcrumbs } from "@/components/chrome/Breadcrumbs";
import { PageTemplate } from "@/components/templates/PageTemplate";
import { StandardTemplate } from "@/components/templates/StandardTemplate";
import { FaqsTemplate } from "@/components/templates/FaqsTemplate";
import { LegalTemplate } from "@/components/templates/LegalTemplate";
import { HubTemplate } from "@/components/templates/HubTemplate";
import {
  LibraryIndexTemplate,
  LibraryPostTemplate,
} from "@/components/templates/LibraryTemplate";
import { PsychPage } from "@/components/pages/PsychPage";
import { PulmPage } from "@/components/pages/PulmPage";
import { DoctorsPage } from "@/components/pages/DoctorsPage";
import { DocPage } from "@/components/pages/DocPage";
import { PALLAVI, ANISH } from "@/components/pages/doc-data";
import { AboutPage } from "@/components/pages/AboutPage";
import { MlPage } from "@/components/pages/MlPage";
import { StartPage } from "@/components/pages/StartPage";
import { VisitPage } from "@/components/pages/VisitPage";
import { BookPage } from "@/components/pages/BookPage";
import { ContactPage } from "@/components/pages/ContactPage";
import { DESIGNED_FAQS } from "@/lib/designed-faqs";
import {
  JsonLd,
  graph,
  webSiteNode,
  clinicNode,
  physicianNode,
  psychologistNode,
  medicalWebPageNode,
  faqPageNode,
  reviewerKey,
} from "@/lib/jsonld";

// Designed pages take precedence over the generic templates.
const DESIGNED: Record<string, React.JSX.Element> = {
  "/psychiatry/": <PsychPage />,
  "/pulmonology/": <PulmPage />,
  "/doctors/": <DoctorsPage />,
  "/doctors/dr-pallavi-rajhans/": <DocPage d={PALLAVI} />,
  "/doctors/dr-anish-kumar/": <DocPage d={ANISH} />,
  "/about/": <AboutPage />,
  "/mind-and-lungs/": <MlPage />,
  "/where-to-start/": <StartPage />,
  "/first-visit/": <VisitPage />,
  "/book/": <BookPage />,
  "/contact/": <ContactPage />,
};

// Physician nodes only where a doctor is a named subject of the page.
const DESIGNED_PHYSICIANS: Record<string, ("pallavi" | "anish")[]> = {
  "/psychiatry/": ["pallavi"],
  "/pulmonology/": ["anish"],
  "/doctors/": ["pallavi", "anish"],
  "/doctors/dr-pallavi-rajhans/": ["pallavi"],
  "/doctors/dr-anish-kumar/": ["anish"],
  "/about/": ["pallavi", "anish"],
  "/mind-and-lungs/": ["pallavi", "anish"],
  "/where-to-start/": ["pallavi", "anish"],
  "/book/": ["pallavi", "anish"],
};

// Person (never Physician) nodes where a psychologist is a named subject.
const DESIGNED_PSYCHOLOGISTS: Record<
  string,
  (keyof typeof siteConfig.psychologists)[]
> = {
  "/doctors/": ["khushi", "avleen"],
};

function designedGraph(url: string, doc: Doc) {
  const reviewer =
    "reviewer" in doc.data ? reviewerKey(doc.data.reviewer) : undefined;
  const lastReviewed =
    "lastReviewed" in doc.data ? doc.data.lastReviewed : undefined;
  const nodes: object[] = [
    webSiteNode(),
    clinicNode(),
    ...(DESIGNED_PHYSICIANS[url] ?? []).map(physicianNode),
    ...(DESIGNED_PSYCHOLOGISTS[url] ?? []).map(psychologistNode),
    medicalWebPageNode({
      path: url,
      name: doc.data.seoTitle,
      description: doc.data.description,
      type: url === "/contact/" ? "ContactPage" : undefined,
      reviewedBy: reviewer,
      lastReviewed,
    }),
  ];
  const faqs = DESIGNED_FAQS[url];
  if (faqs?.length) nodes.push(faqPageNode(url, faqs));
  return graph(nodes);
}

export function generateStaticParams() {
  return CONTENT.map((d) => ({
    slug: d.data.url.split("/").filter(Boolean),
  }));
}

type Params = { slug: string[] };

// Everything on this catch-all — breadcrumbs included — depends on the slug,
// so no part of the page can render from an instant shell. Declared blocking:
// navigations keep the current page until this one has rendered.
export const instant = false;

function urlFromParams(params: Params) {
  return `/${params.slug.join("/")}/`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const doc = getDoc(urlFromParams(await params));
  if (!doc) return {};
  return {
    // absolute: seoTitle is the literal <title> (schema caps it at 60 chars);
    // the "%s | Clinic" template would push rendered titles over the limit.
    title: { absolute: doc.data.seoTitle },
    description: doc.data.description,
    alternates: {
      canonical: doc.data.url,
      // Markdown mirror served by proxy.ts + /api/md.
      types: {
        "text/markdown": `${doc.data.url.slice(0, -1)}.md`,
      },
    },
    openGraph: {
      title: doc.data.seoTitle,
      description: doc.data.description,
      url: doc.data.url,
      // Metadata image files would append a segment after [...slug].
      images: [
        {
          url: `/api/og${doc.data.url}`,
          ...OG_SIZE,
          type: "image/png",
          alt: siteConfig.name,
        },
      ],
    },
  };
}

/** Breadcrumb trail: intermediate crumbs come from parent URLs that have docs. */
function crumbsFor(doc: Doc) {
  const url = doc.data.url;
  const segs = url.split("/").filter(Boolean);
  const items: { href: string; label: string }[] = [];
  for (let i = 1; i < segs.length; i++) {
    const parentUrl = `/${segs.slice(0, i).join("/")}/`;
    const parent = getDoc(parentUrl);
    items.push({ href: parentUrl, label: parent?.data.title ?? segs[i - 1] });
  }
  items.push({ href: url, label: doc.data.title });
  return items;
}

function renderDoc(doc: Doc) {
  switch (doc.kind) {
    case "page":
      return <PageTemplate doc={doc} />;
    case "hub":
      return <HubTemplate doc={doc} />;
    case "standard":
      return doc.data.url === "/faqs/" ? (
        <FaqsTemplate doc={doc} />
      ) : (
        <StandardTemplate doc={doc} />
      );
    case "legal":
      return <LegalTemplate doc={doc} />;
    case "library-index":
      return <LibraryIndexTemplate doc={doc} />;
    case "library-post":
      return <LibraryPostTemplate doc={doc} />;
  }
}

type SearchParams = Record<string, string | string[] | undefined>;

// The no-JS /api/book path redirects failures back to /book/?error=...;
// the summary has to be server-rendered so it shows without JavaScript.
async function BookWithErrors({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { error } = await searchParams;
  return (
    <BookPage
      initialErrors={
        typeof error === "string" ? messagesForErrorParam(error) : []
      }
    />
  );
}

export default async function ContentPage({
  params,
  searchParams,
}: {
  params: Promise<Params>;
  searchParams: Promise<SearchParams>;
}) {
  const doc = getDoc(urlFromParams(await params));
  if (!doc) notFound();
  const designed = DESIGNED[doc.data.url];
  return (
    <>
      <Breadcrumbs items={crumbsFor(doc)} />
      {designed ? (
        <>
          <JsonLd data={designedGraph(doc.data.url, doc)} />
          {doc.data.url === "/book/" ? (
            <Suspense fallback={null}>
              <BookWithErrors searchParams={searchParams} />
            </Suspense>
          ) : (
            designed
          )}
        </>
      ) : (
        renderDoc(doc)
      )}
    </>
  );
}
