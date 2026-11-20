"use client";

import { useRef } from "react";

import { marqueeRows } from "@/lib/data";
import { gsap, ScrollTrigger, useGSAP, prefersReducedMotion } from "@/components/motion/gsap";

function Star() {
  return (
    <svg viewBox="0 0 24 24" className="mx-[0.35em] inline-block size-[0.42em] shrink-0 text-coral" aria-hidden>
      <path d="M12 0c.6 6.7 5.3 11.4 12 12-6.7.6-11.4 5.3-12 12-.6-6.7-5.3-11.4-12-12C6.7 11.4 11.4 6.7 12 0Z" fill="currentColor" />
    </svg>
  );
}

/**
 * Two lines of the stack running in opposite directions. Each track holds its
 * content twice and moves exactly one copy's width, so the loop never shows a
 * seam. Scrolling briefly speeds both up; reduced motion stops them.
 */
export function Marquee() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const tracks = gsap.utils.toArray<HTMLElement>("[data-track]");
      const tweens = tracks.map((t, i) =>
        gsap.fromTo(
          t,
          { xPercent: i % 2 ? -50 : 0 },
          { xPercent: i % 2 ? 0 : -50, duration: 38, ease: "none", repeat: -1 },
        ),
      );
      const boost = { v: 1 };
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          const target = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5);
          gsap.to(boost, {
            v: target,
            duration: 0.2,
            overwrite: true,
            onUpdate: () => tweens.forEach((tw) => tw.timeScale(boost.v)),
            onComplete: () => {
              gsap.to(boost, { v: 1, duration: 1.2, onUpdate: () => tweens.forEach((tw) => tw.timeScale(boost.v)) });
            },
          });
        },
        onToggle: (self) => tweens.forEach((tw) => (self.isActive ? tw.resume() : tw.pause())),
      });
      return () => st.kill();
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label="Tools I use" className="theme-navy overflow-hidden py-[clamp(2rem,5vw,5rem)]">
      {marqueeRows.map((row, i) => (
        <div key={i} className="flex whitespace-nowrap">
          <div data-track className="flex shrink-0">
            {[0, 1].map((copy) => (
              <p
                key={copy}
                aria-hidden={copy === 1}
                className={`display flex shrink-0 items-center text-[clamp(3.5rem,10vw,10rem)] leading-[1.02] ${
                  i % 2 ? "text-transparent [-webkit-text-stroke:1.5px_rgb(var(--cream))]" : "text-cream"
                }`}
              >
                {row.map((word) => (
                  <span key={word} className="flex items-center">
                    {word}
                    <Star />
                  </span>
                ))}
              </p>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
