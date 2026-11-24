export type FaqItem = { q: string; a: React.ReactNode };

// FAQPage JSON-LD helper. `a` must be plain text for schema; pass `aText` if
// the rendered answer contains markup.
export function faqJsonLd(items: { q: string; aText: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.aText },
    })),
  };
}

type Item = { q: string; a: React.ReactNode; aText?: string };

// Native details/summary FAQ; plus icon turns to a cross when open.
export function Faq({
  items,
  withJsonLd = true,
  className = "",
}: {
  items: Item[];
  withJsonLd?: boolean;
  className?: string;
}) {
  const plain = items.every((i) => typeof i.a === "string" || i.aText);
  return (
    <>
      <div className={`faq${className ? ` ${className}` : ""}`}>
        {items.map((f, i) => (
          <details key={i} open={i === 0}>
            <summary>
              {f.q}
              <i aria-hidden="true" />
            </summary>
            <div>{typeof f.a === "string" ? <p>{f.a}</p> : f.a}</div>
          </details>
        ))}
      </div>
      {withJsonLd && plain ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              faqJsonLd(
                items.map((i) => ({
                  q: i.q,
                  aText: i.aText ?? (i.a as string),
                })),
              ),
            ),
          }}
        />
      ) : null}
    </>
  );
}
