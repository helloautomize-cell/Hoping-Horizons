"use client";

import { useEffect, useState } from "react";

// Current year, filled on mount (clock reads are banned during prerender).
export function Year() {
  const [y, setY] = useState<number | null>(null);
  useEffect(() => {
    const id = setTimeout(() => setY(new Date().getFullYear()), 0);
    return () => clearTimeout(id);
  }, []);
  return <>{y ?? ""}</>;
}
