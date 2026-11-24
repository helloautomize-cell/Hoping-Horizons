import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeelIcon } from "@/components/ui/FeelIcon";
import { FEEL_ICON_KEYS } from "@/lib/content/sections";

export const metadata: Metadata = {
  title: "Feel icons",
  robots: { index: false, follow: false },
};

// Dev-only reference for the FeelIcon set (feel-icons.md). 404 in production.
export default function FeelIconsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <main className="wrap" style={{ padding: "56px 0 96px" }}>
      <p
        style={{
          fontSize: 13,
          fontWeight: 700,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "var(--stone)",
        }}
      >
        Dev only · {FEEL_ICON_KEYS.length} icons
      </p>
      <h1
        style={{
          fontSize: "clamp(30px, 4vw, 44px)",
          fontWeight: 600,
          letterSpacing: "-0.02em",
          margin: "10px 0 34px",
        }}
      >
        Feel icons
      </h1>
      <div className="figrid">
        {FEEL_ICON_KEYS.map((k) => (
          <div className="ficell" key={k}>
            <FeelIcon icon={k} />
            <code>{k}</code>
          </div>
        ))}
      </div>
    </main>
  );
}
