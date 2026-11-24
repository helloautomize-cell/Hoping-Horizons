"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/brand/Logo";
import { Icon } from "@/components/brand/Icon";
import { Button } from "@/components/ui/Button";
import { TOP_NAV, HUBS, type Hub } from "@/lib/nav";
import { siteConfig } from "@/lib/site-config";
import { MobileMenu } from "./MobileMenu";

const CHEV = (
  <svg width="10" height="6" viewBox="0 0 10 6" fill="none" aria-hidden="true">
    <path
      d="M1 1l4 4 4-4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

function MegaPanel({ hub }: { hub: Hub }) {
  const doc = siteConfig.doctors[hub.doctor];
  return (
    <div className="mega">
      <div className="mg">
        <div className="mgcol services">
          <span className="nav-h">Services</span>
          <ul>
            {hub.services.map((s) => (
              <li key={s.href}>
                <Link href={s.href}>
                  {s.icon ? <Icon name={s.icon} size={22} /> : null}
                  <span>{s.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="mgcol">
          <span className="nav-h">Conditions</span>
          <ul>
            {hub.conditions.map((c) => (
              <li key={c.href}>
                <Link href={c.href}>
                  {c.icon ? <Icon name={c.icon} size={22} /> : null}
                  <span>{c.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className="mgdoc">
          <div className="mgdoc-top">
            <Image src={hub.avatar} alt={doc.name} width={48} height={48} />
            <div>
              <b>{doc.name}</b>
              <p>{doc.role}</p>
            </div>
          </div>
          <div className="row">
            <Link className="lnk" href={`/doctors/${doc.slug}/`}>
              View profile
            </Link>
            <Link className="btn b-amber b-sm" href="/book/">
              Book
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const hdrRef = useRef<HTMLElement>(null);
  const progRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const liRefs = useRef<Record<string, HTMLLIElement | null>>({});

  // Sticky hairline + scroll progress (direct DOM writes, no re-renders).
  useEffect(() => {
    const hdr = hdrRef.current;
    let raf = 0;
    const apply = () => {
      raf = 0;
      const y = window.scrollY;
      hdr?.classList.toggle("sc", y > 8);
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      progRef.current?.style.setProperty(
        "--p",
        max > 0 ? String(y / max) : "0",
      );
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Clear pending hover-intent timers on unmount.
  useEffect(() => {
    const t = timers.current;
    return () => Object.values(t).forEach(clearTimeout);
  }, []);

  // Close sheet/menu on route change (async: sync setState in effects is banned).
  useEffect(() => {
    const id = setTimeout(() => {
      setSheetOpen(false);
      setOpen(null);
    }, 0);
    return () => clearTimeout(id);
  }, [pathname]);

  const scheduleOpen = (key: string) => {
    timers.current[key] = setTimeout(() => setOpen(key), 120);
  };
  const cancelOpen = (key: string) => {
    if (timers.current[key]) {
      clearTimeout(timers.current[key]);
      delete timers.current[key];
    }
  };
  const close = (key: string) => {
    cancelOpen(key);
    setOpen((o) => (o === key ? null : o));
  };

  const onLiBlur = (key: string) => (e: React.FocusEvent) => {
    const li = liRefs.current[key];
    if (li && e.relatedTarget && li.contains(e.relatedTarget)) return;
    close(key);
  };
  const onLiKeyDown = (key: string) => (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && open === key) {
      setOpen(null);
      liRefs.current[key]?.querySelector("a")?.focus();
    }
  };

  const isOn = (href: string) => pathname === href || pathname.startsWith(href);

  const hubByKey = (k: string) => HUBS.find((h) => h.key === k)!;

  return (
    <>
      <header className="hdr" ref={hdrRef}>
        <div className="w">
          <Link
            className="logo"
            href="/"
            aria-label="Hoping Horizons Clinic home"
          >
            <Logo />
          </Link>
          <nav aria-label="Main">
            <ul className="nav-list">
              {TOP_NAV.map((item) => {
                if (!item.mega) {
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={isOn(item.href) ? "on" : ""}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                }
                const hub = hubByKey(item.mega);
                const expanded = open === item.mega;
                return (
                  <li
                    key={item.href}
                    className={expanded ? "open" : ""}
                    ref={(el) => {
                      liRefs.current[item.mega!] = el;
                    }}
                    onMouseEnter={() => scheduleOpen(item.mega!)}
                    onMouseLeave={() => close(item.mega!)}
                    onBlur={onLiBlur(item.mega)}
                    onKeyDown={onLiKeyDown(item.mega)}
                  >
                    <Link
                      href={item.href}
                      className={isOn(item.href) ? "on" : ""}
                      onFocus={() => setOpen(item.mega!)}
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      className="chev"
                      aria-expanded={expanded}
                      aria-label={`${item.label} menu`}
                      onClick={() =>
                        setOpen((o) => (o === item.mega ? null : item.mega!))
                      }
                      onFocus={() => setOpen(item.mega!)}
                    >
                      {CHEV}
                    </button>
                    {expanded ? <MegaPanel hub={hub} /> : null}
                  </li>
                );
              })}
            </ul>
          </nav>
          <Button size="sm" href="/book/" className="book">
            Book a visit
          </Button>
          <button
            type="button"
            className="menu"
            aria-label="Open menu"
            aria-expanded={sheetOpen}
            onClick={() => setSheetOpen(true)}
          >
            <svg
              width="18"
              height="14"
              viewBox="0 0 18 14"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1 1h16M1 7h16M1 13h16"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <i className="prog" ref={progRef} aria-hidden="true" />
      </header>
      <MobileMenu open={sheetOpen} onClose={() => setSheetOpen(false)} />
    </>
  );
}
