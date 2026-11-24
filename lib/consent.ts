"use client";

// Cookie-consent store. One localStorage key, a cached snapshot for
// useSyncExternalStore, a custom event for subscribers. No analytics load
// until consent is given; the analytics loader is wired in separately.
import { useSyncExternalStore } from "react";

export type Consent = {
  analytics: boolean;
  set: number; // timestamp
};

const KEY = "hh-consent-v1";
const CHANGE = "hh-consent-change";
const OPEN_SETTINGS = "hh-cookie-open";

let cached: Consent | null | undefined; // undefined = not yet read

function read(): Consent | null {
  if (cached !== undefined) return cached;
  try {
    const raw = localStorage.getItem(KEY);
    cached = raw ? (JSON.parse(raw) as Consent) : null;
  } catch {
    cached = null;
  }
  return cached;
}

function write(c: Consent) {
  cached = c;
  try {
    localStorage.setItem(KEY, JSON.stringify(c));
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(CHANGE));
}

export const consent = {
  /** null until the patient has chosen. */
  get(): Consent | null {
    return typeof window === "undefined" ? null : read();
  },
  acceptAll() {
    write({ analytics: true, set: Date.now() });
  },
  declineAll() {
    write({ analytics: false, set: Date.now() });
  },
  save(analytics: boolean) {
    write({ analytics, set: Date.now() });
  },
  /** The footer "Cookie settings" link calls this; the banner listens. */
  openSettings() {
    window.dispatchEvent(new Event(OPEN_SETTINGS));
  },
  onOpenSettings(cb: () => void) {
    window.addEventListener(OPEN_SETTINGS, cb);
    return () => window.removeEventListener(OPEN_SETTINGS, cb);
  },
};

function subscribe(cb: () => void) {
  const h = () => {
    cached = undefined; // drop the snapshot so the next read re-parses
    cb();
  };
  window.addEventListener(CHANGE, h);
  window.addEventListener("storage", h);
  return () => {
    window.removeEventListener(CHANGE, h);
    window.removeEventListener("storage", h);
  };
}

// Cached snapshot: read() returns the same object reference until a write,
// which is what useSyncExternalStore needs.
const serverSnapshot = () => null;
const clientSnapshot = () => read();

export function useConsent(): Consent | null {
  return useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
}
