"use client";

import { useRef } from "react";

import { cn } from "@/lib/utils";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/components/motion/gsap";

/**
 * Section heading: one giant condensed title, with an optional intro set beside
 * it. The letters rise out of their masks the first time the title scrolls in.
 */
export function SectionTitle({
  title,
  intro,
  className,
  id,
}: {
  title: string;
  intro?: React.ReactNode;
  className?: string;
  id?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      ref.current.setAttribute("aria-label", title);
      const split = new SplitText(ref.current, { type: "words,chars", mask: "chars" });
      [...split.words, ...split.chars].forEach((c) => c.setAttribute("aria-hidden", "true"));
      gsap.from(split.chars, {
        yPercent: 105,
        duration: 0.9,
        ease: "expo.out",
        stagger: 0.025,
        scrollTrigger: { trigger: ref.current, start: "top 85%", once: true },
      });
      return () => split.revert();
    },
    { scope: ref },
  );

  return (
    <div className={cn("grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-16", className)}>
      <h2 ref={ref} id={id} className="display text-[clamp(4rem,12.5vw,13rem)]">
        {title}
      </h2>
      {intro ? <p className="max-w-[48ch] text-pretty text-lg leading-relaxed opacity-80 lg:pb-4">{intro}</p> : null}
    </div>
  );
}
