"use client";

import { useState } from "react";
import Link from "next/link";
import { DrawSymbol } from "@/components/ui/DrawSymbol";
import { Chip } from "@/components/ui/Chip";
import { FeelIcon } from "@/components/ui/FeelIcon";

export type LibraryCardPost = {
  url: string;
  title: string;
  category: "Mind" | "Lungs" | "Both";
  byline: string; // "Written by Dr. X · 13 May 2025 · 7 min read"
  icon?: string; // FeelIcon key; replaces the brain/lungs cover symbol
};

const CATS = ["All", "Mind", "Lungs", "Both"] as const;

function Cover({
  category,
  icon,
}: {
  category: LibraryCardPost["category"];
  icon?: string;
}) {
  if (icon) {
    return (
      <div className="lcov lcov-ico" aria-hidden="true">
        <FeelIcon icon={icon} />
      </div>
    );
  }
  if (category === "Both") {
    return (
      <div className="lcov lcov-both" aria-hidden="true">
        <DrawSymbol symbol="sy-brain" sw={5} />
        <DrawSymbol symbol="sy-lungs" sw={5} />
      </div>
    );
  }
  return (
    <div className={`lcov lcov-${category.toLowerCase()}`} aria-hidden="true">
      <DrawSymbol
        symbol={category === "Mind" ? "sy-brain" : "sy-lungs"}
        sw={5}
      />
    </div>
  );
}

// Index: Mind / Lungs / Both filter chips over the article cards. All cards
// render in the initial HTML; chips only filter the visible set.
export function LibraryBrowser({ posts }: { posts: LibraryCardPost[] }) {
  const [cat, setCat] = useState<(typeof CATS)[number]>("All");
  const shown = posts.filter((p) => cat === "All" || p.category === cat);
  return (
    <>
      <div
        className="lchips"
        role="group"
        aria-label="Filter articles by topic"
      >
        {CATS.map((c) => (
          <Chip key={c} pressed={cat === c} onToggle={() => setCat(c)}>
            {c}
          </Chip>
        ))}
      </div>
      <div className="lib-cards">
        {shown.map((p) => (
          <Link key={p.url} href={p.url} className="lib-card">
            <Cover category={p.category} icon={p.icon} />
            <div className="lib-card-body">
              <small className="cat">{p.category}</small>
              <b>{p.title}</b>
              <small className="by">{p.byline}</small>
            </div>
          </Link>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="lib-empty">No articles in this topic yet.</p>
      ) : null}
    </>
  );
}
