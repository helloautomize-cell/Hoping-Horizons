"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { HUBS, TOP_NAV } from "@/lib/nav";
import { siteConfig } from "@/lib/site-config";
import { hoursLine, ANISH_HOURS } from "@/lib/hours";

const CHEV = (
  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" aria-hidden="true">
    <path
      d="M1 1.5l5 5 5-5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

export function MobileMenu({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [grps, setGrps] = useState<Record<string, boolean>>({});
  const closeRef = useRef<HTMLButtonElement>(null);

  // Lock body scroll, move focus in, restore on unmount/close.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const toggle = (k: string) => setGrps((g) => ({ ...g, [k]: !g[k] }));
  const plain = TOP_NAV.filter((i) => !i.mega || i.mega === "doctors");

  return (
    <div
      className={["sheet", open ? "open" : ""].join(" ").trim()}
      aria-hidden={!open}
    >
      <div className="sheet-top">
        <Link
          className="shlogo"
          href="/"
          aria-label="Hoping Horizons Clinic home"
          onClick={onClose}
          tabIndex={open ? 0 : -1}
        >
          <Logo />
        </Link>
        <button
          type="button"
          className="menu"
          ref={closeRef}
          aria-label="Close menu"
          onClick={onClose}
          tabIndex={open ? 0 : -1}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M3 3l10 10M13 3L3 13"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
      <nav className="sheet-nav" aria-label="Mobile">
        {HUBS.map((hub) => (
          <div
            key={hub.key}
            className={["grp", grps[hub.key] ? "open" : ""].join(" ").trim()}
          >
            <button
              type="button"
              aria-expanded={!!grps[hub.key]}
              onClick={() => toggle(hub.key)}
              tabIndex={open ? 0 : -1}
            >
              {hub.label} {CHEV}
            </button>
            <div className="grp-list">
              <Link
                className="hub-link"
                href={hub.href}
                onClick={onClose}
                tabIndex={open && grps[hub.key] ? 0 : -1}
              >
                {hub.label} overview
              </Link>
              <span className="nav-h">Services</span>
              {hub.services.map((s) => (
                <Link
                  key={s.href}
                  href={s.href}
                  onClick={onClose}
                  tabIndex={open && grps[hub.key] ? 0 : -1}
                >
                  {s.label}
                </Link>
              ))}
              <span className="nav-h">Conditions</span>
              {hub.conditions.map((c) => (
                <Link
                  key={c.href}
                  href={c.href}
                  onClick={onClose}
                  tabIndex={open && grps[hub.key] ? 0 : -1}
                >
                  {c.label}
                </Link>
              ))}
            </div>
          </div>
        ))}
        {plain.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            onClick={onClose}
            tabIndex={open ? 0 : -1}
          >
            {i.label}
          </Link>
        ))}
      </nav>
      <div className="sheet-bt">
        <Link
          className="btn b-amber"
          href="/book/"
          onClick={onClose}
          tabIndex={open ? 0 : -1}
        >
          Book a visit
        </Link>
        <a
          className="btn b-line"
          href={`tel:${siteConfig.phone.e164}`}
          tabIndex={open ? 0 : -1}
        >
          Call {siteConfig.phone.display}
        </a>
      </div>
      <p className="sh-hrs">
        {hoursLine()} IST. {ANISH_HOURS}.
      </p>
    </div>
  );
}
