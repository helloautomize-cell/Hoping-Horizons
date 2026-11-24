"use client";

import { consent } from "@/lib/consent";

// Footer "Cookie settings" link: reopens the banner in settings mode.
export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      className={className}
      onClick={() => consent.openSettings()}
    >
      Cookie settings
    </button>
  );
}
