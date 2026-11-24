import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

type Item = { href: string; label: string };

// Accessible breadcrumbs + BreadcrumbList JSON-LD. `items` excludes Home;
// the last item is the current page (aria-current, not a link).
export function Breadcrumbs({ items }: { items: Item[] }) {
  const all: Item[] = [{ href: "/", label: "Home" }, ...items];
  const ld = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.label,
      item: `${siteConfig.url}${it.href}`,
    })),
  };
  return (
    <>
      <nav className="crumb w" aria-label="Breadcrumb">
        <ol>
          {all.map((it, i) =>
            i < all.length - 1 ? (
              <li key={it.href}>
                <Link href={it.href}>{it.label}</Link>
              </li>
            ) : (
              <li key={it.href} aria-current="page">
                {it.label}
              </li>
            ),
          )}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
      />
    </>
  );
}
