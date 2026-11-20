"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import Lenis from "lenis";

import { gsap, ScrollTrigger, prefersReducedMotion } from "@/components/motion/gsap";

const LenisContext = createContext<{ current: Lenis | null }>({ current: null });

/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and the
 * scroll position never disagree. Off entirely for reduced-motion users, who
 * get native scrolling.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Route same-page anchor links through Lenis so they glide instead of jump.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
      const id = a.getAttribute("href")!;
      const target = id === "#top" ? 0 : document.querySelector(id);
      if (target === null) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement | number, { offset: id === "#top" ? 0 : -72 });
      history.replaceState(null, "", id);
    };
    document.addEventListener("click", onClick);

    return () => {
      document.removeEventListener("click", onClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return <LenisContext.Provider value={lenisRef}>{children}</LenisContext.Provider>;
}

/** The live Lenis instance (null under reduced motion), for pausing page scroll behind overlays. */
export function useLenis() {
  return useContext(LenisContext);
}

/** Smoothly scroll to a selector or the top; falls back to native scrolling. */
export function useScrollTo() {
  const lenis = useContext(LenisContext);
  return (target: string) => {
    if (lenis.current) {
      const el = target === "#top" ? 0 : document.querySelector(target);
      if (el !== null) lenis.current.scrollTo(el as HTMLElement | number, { offset: target === "#top" ? 0 : -72 });
      return;
    }
    if (target === "#top") window.scrollTo({ top: 0 });
    else document.querySelector(target)?.scrollIntoView({ block: "start" });
  };
}
