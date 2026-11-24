"use client";

import { useEffect, useState } from "react";
import { siteConfig } from "@/lib/site-config";

// SSR renders the address obfuscated; on mount it becomes a real mailto.
export function ObfuscatedEmail({ className }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(id);
  }, []);
  const email = siteConfig.email;
  const [user, domain] = email.split("@");
  if (!mounted) {
    return (
      <span className={className}>
        {user} [at] {domain}
      </span>
    );
  }
  return (
    <a className={className} href={`mailto:${email}`}>
      {email}
    </a>
  );
}
