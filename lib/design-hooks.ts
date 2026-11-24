"use client";
// Shared hooks for the designed pages. All are client-only, DOM-first:
// continuous values are written straight to the DOM inside rAF, never via setState.
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { nowIST } from "./hours";

const rmSubscribe = (cb: () => void) => {
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    rmSubscribe,
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * Preview parity: elements with .rv that start below ~90% of the viewport get
 * .pre (hidden), removed when they intersect (adding .in). Runs pre-paint.
 */
export function useReveal<T extends HTMLElement>(ref: RefObject<T | null>) {
  const rm = useReducedMotion();
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const vh0 = innerHeight;
    const els = [...root.querySelectorAll<HTMLElement>(".rv")];
    for (const el of els)
      if (el.getBoundingClientRect().top > vh0 * 0.9 && !rm)
        el.classList.add("pre");
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es)
          if (e.isIntersecting) {
            e.target.classList.remove("pre");
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ref, rm]);
}

/**
 * Continuous scroll progress of a tall (pinned) container: 0..1 as the
 * element scrolls through the viewport. Written to `--sp` on the element.
 * cb fires inside the rAF loop (DOM writes only, no re-renders).
 */
export function useScrollProgress<T extends HTMLElement>(
  ref: RefObject<T | null>,
  cb?: (p: number, el: T) => void,
) {
  const cbRef = useRef(cb);
  useEffect(() => {
    cbRef.current = cb;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0,
      live = true;
    const frame = () => {
      if (!live) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, r.height - innerHeight);
      const p = Math.min(1, Math.max(0, -r.top / span));
      el.style.setProperty("--sp", p.toFixed(4));
      cbRef.current?.(p, el);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      live = false;
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

/** Current India wall-clock ({dow Mon-first, hr decimal}), refreshed every `ms`. */
export function useIstNow(ms = 30_000): { dow: number; hr: number } | null {
  const [now, setNow] = useState<{ dow: number; hr: number } | null>(null);
  useEffect(() => {
    const t = () => setNow(nowIST());
    t();
    const id = setInterval(t, ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}
