"use client";

import { useEffect, useState } from "react";

type Item = { id: string; label: string };

// Sticky "On this page" rail for service/condition pages. Scroll-spy marks
// the section currently in the reading band; hidden below the .pg-cols
// breakpoint (pure wayfinding aid, never required for navigation).
export function PageToc({ items }: { items: Item[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-18% 0px -66% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // items is a stable serialized prop from the server component.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <nav className="pg-toc" aria-label="On this page">
      <small>On this page</small>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
