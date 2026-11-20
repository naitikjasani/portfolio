"use client";

import { useRef, useState } from "react";

import { principles } from "@/lib/data";
import { cn } from "@/lib/utils";
import { WaveEdge } from "@/components/decor/shapes";
import { gsap, useGSAP, prefersReducedMotion } from "@/components/motion/gsap";
import { SectionTitle } from "@/components/site/section-title";

/**
 * Principles as a typographic playground: each line is a button. Hover, focus
 * or tap one and its title scrambles back into place while the row inverts and
 * opens to show what it means in practice and who said it first.
 */
export function Principles() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  const { contextSafe } = useGSAP({ scope: root });

  const activate = contextSafe((i: number) => {
    if (i === open) return;
    setOpen(i);
    if (prefersReducedMotion()) return;
    const title = root.current?.querySelector<HTMLElement>(`[data-title="${i}"]`);
    if (title) {
      gsap.to(title, {
        duration: 0.7,
        scrambleText: { text: principles[i].title, chars: "upperCase", speed: 0.6, revealDelay: 0.1 },
      });
    }
  });

  return (
    <section id="principles" ref={root} className="theme-cream relative scroll-mt-16 pt-[clamp(4rem,8vw,8rem)]">
      <div className="bleed">
        <SectionTitle
          title="Principles"
          intro="The rules experienced engineers keep coming back to. I didn't invent them; I try to work by them. Each one is credited to whoever put it best."
        />

        <ul className="mt-12 border-t-2 border-navy">
          {principles.map((p, i) => {
            const isOpen = open === i;
            return (
              <li key={p.title} className="border-b border-navy/20">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`principle-${i}`}
                  aria-label={p.title}
                  onMouseEnter={() => activate(i)}
                  onFocus={() => activate(i)}
                  onClick={() => activate(i)}
                  className={cn(
                    "-mx-[var(--gutter)] block w-[calc(100%+2*var(--gutter))] px-[var(--gutter)] text-left transition-colors duration-500",
                    isOpen ? "bg-navy text-cream" : "hover:bg-navy/5",
                  )}
                >
                  <span className="grid gap-x-12 gap-y-4 py-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center">
                    <span data-title={i} aria-hidden className="display block text-[clamp(2.6rem,7vw,7.5rem)]">
                      {p.title}
                    </span>
                    <span
                      id={`principle-${i}`}
                      className={cn(
                        "grid transition-[grid-template-rows,opacity] duration-500",
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0 lg:grid-rows-[1fr]",
                      )}
                    >
                      <span className="overflow-hidden">
                        <span className="block text-lg leading-relaxed">{p.claim}</span>
                        <span className={cn("mt-3 block text-base leading-relaxed", isOpen ? "text-coral" : "opacity-70")}>
                          {p.source}
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      <WaveEdge accent className="-mb-px mt-[clamp(4rem,8vw,7rem)] text-navy" />
    </section>
  );
}
