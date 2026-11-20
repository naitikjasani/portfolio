"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Download, Menu, X } from "lucide-react";

import { navItems } from "@/lib/data";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useScrollSpy } from "@/hooks/use-scroll-spy";
import { Flip, gsap, prefersReducedMotion } from "@/components/motion/gsap";

const ids = navItems.map((n) => n.id);

/**
 * Full-width navigation. The coral underline is a single element that GSAP Flip
 * physically moves into whichever link is active, so it glides between sections
 * instead of blinking on and off.
 */
export function SiteNav() {
  const active = useScrollSpy(ids, 96);
  const [open, setOpen] = useState(false);
  const indicator = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const overlay = useRef<HTMLDivElement>(null);

  // Move the indicator into the active link, animating from where it was.
  useLayoutEffect(() => {
    const el = indicator.current;
    if (!el) return;
    const target = active ? linkRefs.current[active] : null;
    const state = Flip.getState(el);
    if (target) {
      target.appendChild(el);
      el.style.opacity = "1";
    } else {
      el.style.opacity = "0";
    }
    if (!prefersReducedMotion()) Flip.from(state, { duration: 0.5, ease: "power3.inOut" });
  }, [active]);

  // Full-screen mobile menu: lock scroll and stagger the links in.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open && overlay.current && !prefersReducedMotion()) {
      gsap.fromTo(
        overlay.current.querySelectorAll("[data-menu-link]"),
        { yPercent: 110 },
        { yPercent: 0, duration: 0.7, ease: "expo.out", stagger: 0.05 },
      );
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
    <header className="fixed inset-x-0 top-0 z-50 bg-navy/90 text-cream backdrop-blur-md">
      <nav aria-label="Primary" className="bleed flex h-16 items-center justify-between gap-6">
        <a href="#top" className="flex items-baseline gap-3" aria-label={`${site.name}, back to top`}>
          <span className="display text-[1.65rem] leading-none tracking-wide">{site.name}</span>
          <span className="hidden text-sm text-cream/60 md:inline">{site.role}</span>
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => (
            <li key={item.id}>
              <a
                ref={(el) => {
                  linkRefs.current[item.id] = el;
                }}
                href={`#${item.id}`}
                aria-current={active === item.id ? "true" : undefined}
                className={cn(
                  "relative block px-3 py-2 text-[0.95rem] transition-colors",
                  active === item.id ? "text-cream" : "text-cream/65 hover:text-cream",
                )}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        {/* Parked offscreen until a section is active; Flip moves it into the link. */}
        <span
          ref={indicator}
          aria-hidden
          className="pointer-events-none absolute inset-x-3 bottom-0.5 h-[3px] rounded-full bg-coral opacity-0"
        />

        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-2 text-sm text-cream/75 xl:inline-flex">
            <span className="size-2 rounded-full bg-coral" aria-hidden />
            Available now
          </span>
          <a
            href={site.resumePdf}
            download
            className="hidden items-center gap-2 rounded-full bg-coral px-4 py-2 text-sm font-semibold text-navy transition-colors hover:bg-cream sm:inline-flex"
          >
            <Download className="size-4" />
            Résumé
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-full border border-cream/25 lg:hidden"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

    </header>
      {open ? (
        <div
          id="mobile-menu"
          ref={overlay}
          className="bleed fixed inset-x-0 bottom-0 top-16 z-50 flex flex-col justify-between overflow-y-auto bg-navy pb-10 pt-6 text-cream lg:hidden"
        >
          <ul className="space-y-1">
            {navItems.map((item) => (
              <li key={item.id} className="overflow-hidden">
                <a
                  data-menu-link
                  href={`#${item.id}`}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "display block text-[clamp(3rem,15vw,5.5rem)]",
                    active === item.id ? "text-coral" : "text-cream",
                  )}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={site.resumePdf}
              download
              className="inline-flex items-center gap-2 rounded-full bg-coral px-5 py-3 font-semibold text-navy"
            >
              <Download className="size-4" />
              Download résumé
            </a>
            <span className="inline-flex items-center gap-2 text-cream/75">
              <span className="size-2 rounded-full bg-coral" aria-hidden />
              {site.joining}
            </span>
          </div>
        </div>
      ) : null}
    </>
  );
}
