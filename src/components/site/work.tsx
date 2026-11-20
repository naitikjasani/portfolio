"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Plus } from "lucide-react";

import { projects, type CaseStudy, type Project } from "@/lib/data";
import { cn } from "@/lib/utils";
import { StackLine } from "@/components/shared/tech-pill";
import { gsap, useGSAP, prefersReducedMotion, splitForMotion } from "@/components/motion/gsap";
import { SectionTitle } from "@/components/site/section-title";
import { CaseStudyDialog } from "@/components/site/case-study-dialog";

export type Featured = Project & { caseStudy: CaseStudy };

const featured = projects.filter((p): p is Featured => Boolean(p.caseStudy));

/**
 * Colour roles per panel tone. Coral panels never carry coral text, so their
 * accents and highlights flip to navy.
 */
export const tones = {
  navy: {
    panel: "bg-navy text-cream",
    muted: "text-cream/75",
    chip: "bg-coral text-navy",
    rule: "border-cream/20",
    line: "bg-cream/20",
    fill: "bg-coral",
    dot: "border-cream/40 bg-navy",
    lit: "bg-coral text-navy",
    primary: "bg-coral text-navy hover:bg-cream",
    secondary: "border-cream/40 hover:border-cream hover:bg-cream hover:text-navy",
  },
  coral: {
    panel: "bg-coral text-navy",
    muted: "text-navy",
    chip: "bg-navy text-coral",
    rule: "border-navy/25",
    line: "bg-navy/20",
    fill: "bg-navy",
    dot: "border-navy/50 bg-coral",
    lit: "bg-navy text-cream",
    primary: "bg-navy text-cream hover:bg-cream hover:text-navy",
    secondary: "border-navy/50 hover:border-navy hover:bg-navy hover:text-coral",
  },
} as const;

/**
 * Selected work: a few projects, each presented as a case study rather than a
 * card. The panel carries the claim, the architecture and the highlights; the
 * full write-up opens on request.
 */
export function Work() {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  // Pip (the assistant) can open a case study for the visitor.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const slug = (e as CustomEvent<{ slug: string }>).detail?.slug;
      if (slug && featured.some((p) => p.slug === slug)) {
        opener.current = document.activeElement as HTMLElement | null;
        setOpenSlug(slug);
      }
    };
    window.addEventListener("wingmate:open-case-study", onOpen);
    return () => window.removeEventListener("wingmate:open-case-study", onOpen);
  }, []);

  return (
    <section id="projects" className="theme-cream relative scroll-mt-16 py-[clamp(4rem,8vw,8rem)]">
      <div className="bleed">
        <SectionTitle
          title="Selected work"
          intro="Chosen from everything on my GitHub for depth, not count. Both are open source and built solo. Open either one for the architecture, decisions and trade-offs."
        />
      </div>

      <div className="mt-[clamp(3rem,6vw,5rem)] space-y-[clamp(1.25rem,2.5vw,2rem)] px-[calc(var(--gutter)*0.5)]">
        {featured.map((p) => (
          <CaseStudyPanel
            key={p.slug}
            project={p}
            onOpen={(el) => {
              opener.current = el;
              setOpenSlug(p.slug);
            }}
          />
        ))}
      </div>

      <CaseStudyDialog
        project={featured.find((p) => p.slug === openSlug) ?? null}
        onClose={() => setOpenSlug(null)}
        restoreFocus={() => opener.current?.focus({ preventScroll: true })}
      />
    </section>
  );
}

function CaseStudyPanel({ project: p, onOpen }: { project: Featured; onOpen: (el: HTMLElement) => void }) {
  const root = useRef<HTMLElement>(null);
  const cs = p.caseStudy;
  const t = tones[cs.tone];
  // Short names get the condensed display cut at poster size; long ones the wide cut, smaller.
  const shortName = p.name.length <= 8;

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const el = root.current!;

      // The panel opens out from a slightly inset frame as it scrolls in.
      gsap.fromTo(
        el,
        { clipPath: "inset(5% 3% 0% 3% round 2.5rem)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 2rem)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top bottom", end: "top 35%", scrub: 0.5 },
        },
      );

      const name = el.querySelector<HTMLElement>("[data-name]");
      if (name) {
        const { pieces } = splitForMotion(name, "chars");
        gsap.from(pieces, {
          yPercent: 110,
          duration: 1,
          ease: "expo.out",
          stagger: 0.025,
          scrollTrigger: { trigger: name, start: "top 85%", once: true },
        });
      }

      // The architecture strip draws left to right; then a packet keeps travelling it while on screen.
      const strip = el.querySelector<HTMLElement>("[data-flow]");
      if (!strip) return;
      const packet = strip.querySelector("[data-flow-packet]");
      const travel = gsap.fromTo(
        packet,
        { left: "0%" },
        { left: "100%", duration: 4.5, ease: "none", repeat: -1, paused: true },
      );
      let drawn = false;
      gsap
        .timeline({
          scrollTrigger: { trigger: strip, start: "top 80%", once: true },
          onComplete: () => {
            drawn = true;
            travel.play();
          },
        })
        .from(strip.querySelector("[data-flow-line]"), {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.1,
          ease: "power3.inOut",
        })
        .from(
          strip.querySelectorAll("[data-flow-step]"),
          { opacity: 0, y: 24, duration: 0.7, ease: "expo.out", stagger: 0.1 },
          "-=0.8",
        );
      gsap.timeline({
        scrollTrigger: {
          trigger: strip,
          start: "top bottom",
          end: "bottom top",
          onToggle: (self) => {
            if (self.isActive && drawn) travel.play();
            else travel.pause();
          },
        },
      });
    },
    { scope: root },
  );

  return (
    <article
      ref={root}
      id={`project-${p.slug}`}
      aria-labelledby={`project-${p.slug}-name`}
      className={cn("scroll-mt-20 rounded-[2rem] p-[clamp(1.5rem,4.5vw,5rem)]", t.panel)}
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {p.context ? <span className={cn("rounded-full px-3 py-1 font-semibold", t.chip)}>{p.context}</span> : null}
        <span className={t.muted}>{p.category}</span>
        <span className={t.muted}>{p.year}</span>
      </div>

      <h3
        id={`project-${p.slug}-name`}
        data-name
        className={cn(
          "mt-6 overflow-hidden pb-[0.04em]",
          shortName
            ? "display text-[clamp(5rem,17vw,19rem)]"
            : "display-wide text-[clamp(2.6rem,7vw,8.5rem)] leading-[0.95]",
        )}
      >
        {p.name}
      </h3>

      <div
        className={cn(
          "mt-8 grid gap-10 border-t pt-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16",
          t.rule,
        )}
      >
        <p className="display-wide max-w-[32ch] text-[clamp(1.35rem,2.1vw,2.2rem)] leading-[1.15]">{cs.statement}</p>
        {p.stats ? (
          <dl className="grid grid-cols-2 gap-6 self-start">
            {p.stats.map((s) => (
              // Label first in the DOM for screen readers; shown under the number.
              <div key={s.label} className="flex flex-col-reverse">
                <dt className={cn("mt-1 text-sm leading-snug", t.muted)}>{s.label}</dt>
                <dd className="display text-[clamp(2.6rem,4.4vw,4.75rem)]">{s.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      <FlowStrip title={cs.flowTitle} steps={cs.flow} tone={cs.tone} />

      <ul className={cn("mt-12 grid gap-x-12 gap-y-8 border-t pt-10 md:grid-cols-2", t.rule)}>
        {cs.highlights.map((h) => (
          <li key={h.title}>
            <h4 className="display-wide text-xl leading-tight">{h.title}</h4>
            <p className={cn("mt-2 max-w-[60ch] text-base leading-relaxed", t.muted)}>{h.body}</p>
          </li>
        ))}
      </ul>

      <div
        className={cn(
          "mt-12 flex flex-col gap-6 border-t pt-8 lg:flex-row lg:items-end lg:justify-between",
          t.rule,
        )}
      >
        <StackLine items={p.stack} className={cn("max-w-[70ch]", t.muted)} litClassName={t.lit} />
        <div className="flex shrink-0 flex-wrap gap-3">
          <button
            type="button"
            onClick={(e) => onOpen(e.currentTarget)}
            aria-haspopup="dialog"
            className={cn(
              "inline-flex h-12 items-center gap-2 rounded-full px-6 text-base font-semibold transition-colors",
              t.primary,
            )}
          >
            <Plus className="size-4" />
            Read the case study
          </button>
          {p.repo ? (
            <a
              href={p.repo}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "inline-flex h-12 items-center gap-2 rounded-full border-2 px-6 text-base font-semibold transition-colors",
                t.secondary,
              )}
            >
              Source code
              <ArrowUpRight className="size-4" />
              <span className="sr-only">(opens GitHub in a new tab)</span>
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

/**
 * The system's main path as a horizontal strip. It is a genuine sequence, so
 * the steps are numbered. Phones swipe through it sideways.
 */
function FlowStrip({ title, steps, tone }: { title: string; steps: CaseStudy["flow"]; tone: CaseStudy["tone"] }) {
  const t = tones[tone];
  return (
    <div data-flow className="mt-12">
      <h4 className="text-base font-semibold">{title}</h4>
      <div className="no-scrollbar relative -mx-[clamp(1.5rem,4.5vw,5rem)] mt-6 overflow-x-auto px-[clamp(1.5rem,4.5vw,5rem)] lg:mx-0 lg:overflow-visible lg:px-0">
        <ol className="relative grid min-w-[60rem] grid-cols-5 gap-6 lg:min-w-0">
          <li aria-hidden className={cn("absolute inset-x-0 top-[0.56rem] h-0.5 list-none", t.line)} data-flow-line>
            <span
              data-flow-packet
              className={cn("absolute top-1/2 hidden size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full motion-safe:block", t.fill)}
            />
          </li>
          {steps.map((s, i) => (
            <li key={s.label} data-flow-step className="relative">
              <span aria-hidden className={cn("relative z-10 block size-5 rounded-full border-2", t.dot)} />
              <p className={cn("mt-4 text-sm font-semibold tabular-nums", t.muted)}>{i + 1}</p>
              <p className="display-wide mt-1 text-lg leading-tight">{s.label}</p>
              <p className={cn("mt-2 text-sm leading-relaxed", t.muted)}>{s.detail}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
