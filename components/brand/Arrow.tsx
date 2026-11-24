import { ARROW } from "@/lib/brand";

// The shared arrow used inside button .ar circles and link tiles.
export function Arrow({ className }: { className?: string }) {
  return (
    <span
      className={className}
      style={{ display: "inline-flex" }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ARROW }}
    />
  );
}
