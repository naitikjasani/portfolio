"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { StackLine } from "@/components/shared/tech-pill";
import { gsap, prefersReducedMotion } from "@/components/motion/gsap";
import { useLenis } from "@/components/motion/smooth-scroll";
import type { Featured } from "@/components/site/work";

/**
 * The full case study as a full-screen dialog. Radix (via ui/dialog) handles
 * focus trapping, Escape and the inert page; Lenis pauses so the page behind
 * stays put while the dialog scrolls itself. Closing waits for the exit
 * animation before the parent unmounts the content.
 */
export function CaseStudyDialog({
  project,
  onClose,
  restoreFocus,
}: {
  project: Featured | null;
  onClose: () => void;
  /** Where focus goes once the dialog is gone; Radix only knows its own trigger, and there isn't one. */
  restoreFocus: () => void;
}) {
  const content = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const closing = useRef(false);

  useEffect(() => {
    if (!project) return;
    lenis.current?.stop();
    // Radix mounts the content in a portal on this render; animate on the next frame.
    const id = requestAnimationFrame(() => {
      const el = content.current;
      if (!el) return;
      el.scrollTop = 0;
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        el,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.inOut", clearProps: "clipPath" },
      );
      gsap.from(el.querySelectorAll("[data-reveal]"), {
        y: 40,
        opacity: 0,
        duration: 0.8,
        ease: "expo.out",
        stagger: 0.06,
        delay: 0.35,
        clearProps: "transform,opacity",
      });
    });
    return () => cancelAnimationFrame(id);
  }, [project, lenis]);

  const requestClose = () => {
    const el = content.current;
    if (closing.current) return;
    const finish = () => {
      closing.current = false;
      lenis.current?.start();
      onClose();
    };
    if (!el || prefersReducedMotion()) return finish();
    closing.current = true;
    gsap.to(el, { clipPath: "inset(0% 0% 100% 0%)", duration: 0.5, ease: "expo.in", onComplete: finish });
  };

  const cs = project?.caseStudy;

  return (
    <Dialog open={Boolean(project)} onOpenChange={(open) => !open && requestClose()}>
      {project && cs ? (
        <DialogContent
          ref={content}
          data-lenis-prevent
          aria-describedby={undefined}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            restoreFocus();
          }}
          onEscapeKeyDown={(e) => {
            e.preventDefault();
            requestClose();
          }}
          className="theme-navy left-0 top-0 h-[100dvh] w-screen max-w-none translate-x-0 overflow-y-auto overscroll-contain rounded-none border-0 shadow-none"
        >
          <header className="bleed sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b border-cream/15 bg-navy/95 backdrop-blur-md">
            <p className="display-wide truncate text-lg">
              {project.name}
              <span className="ml-3 font-sans text-sm font-normal text-cream/70">Case study</span>
            </p>
            <button
              type="button"
              onClick={requestClose}
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full border-2 border-cream/40 px-4 text-sm font-semibold transition-colors hover:border-cream hover:bg-cream hover:text-navy"
            >
              <X className="size-4" />
              Close
            </button>
          </header>

          <div className="bleed pb-[clamp(4rem,8vw,7rem)]">
            <div data-reveal className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-[clamp(2.5rem,5vw,4.5rem)] text-sm">
              {project.context ? (
                <span className="rounded-full bg-coral px-3 py-1 font-semibold text-navy">{project.context}</span>
              ) : null}
              <span className="text-cream/75">{project.category}</span>
              <span className="text-cream/75">{project.year}</span>
            </div>
            <DialogTitle data-reveal className="display mt-6 text-[clamp(3.25rem,10vw,11rem)] font-[850]">
              {project.name}
            </DialogTitle>
            <p data-reveal className="display-wide mt-8 max-w-[34ch] text-[clamp(1.4rem,2.4vw,2.5rem)] leading-[1.15]">
              {cs.statement}
            </p>

            <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-16 border-t-2 border-cream/80 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:gap-20">
              <div className="space-y-16">
                <Block title="Overview">
                  <p className="max-w-[68ch] text-lg leading-relaxed text-cream/85">{cs.overview}</p>
                </Block>

                <Block title={`Architecture: ${cs.flowTitle.toLowerCase()}`}>
                  <ol className="relative max-w-[68ch] space-y-7 border-l-2 border-cream/20 pl-8">
                    {cs.flow.map((s, i) => (
                      <li key={s.label} className="relative">
                        <span
                          aria-hidden
                          className="absolute -left-[2.65rem] top-0.5 size-5 rounded-full border-2 border-coral bg-navy"
                        />
                        <p className="text-sm font-semibold tabular-nums text-coral">Step {i + 1}</p>
                        <p className="display-wide mt-1 text-xl leading-tight">{s.label}</p>
                        <p className="mt-1.5 text-base leading-relaxed text-cream/80">{s.detail}</p>
                      </li>
                    ))}
                  </ol>
                </Block>

                <Block title="Engineering highlights">
                  <List items={cs.highlights} />
                </Block>

                <Block title="Key decisions">
                  <ul className="max-w-[68ch] space-y-7">
                    {cs.decisions.map((d) => (
                      <li key={d.title}>
                        <p className="display-wide text-xl leading-tight">{d.title}</p>
                        <p className="mt-1.5 text-base leading-relaxed text-cream/80">{d.body}</p>
                        {d.href ? (
                          <a
                            href={d.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-coral underline-offset-4 hover:underline"
                          >
                            Read the write-up
                            <ArrowUpRight className="size-3.5" />
                            <span className="sr-only">: {d.title} (opens GitHub in a new tab)</span>
                          </a>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </Block>

                <Block title="Engineering challenges">
                  <List items={cs.challenges} />
                </Block>
              </div>

              <aside className="space-y-10 lg:sticky lg:top-24 lg:self-start">
                <Block title="My contribution" small>
                  <p className="text-base leading-relaxed text-cream/85">{cs.contribution}</p>
                </Block>
                {cs.verification ? (
                  <Block title="How this was verified" small>
                    <p className="text-base leading-relaxed text-cream/85">{cs.verification}</p>
                  </Block>
                ) : null}
                <Block title="Stack" small>
                  <StackLine items={project.stack} className="text-cream/85" />
                </Block>
                <Block title="Links" small>
                  <ul className="space-y-2">
                    {cs.links.map((l) => (
                      <li key={l.href}>
                        <a
                          href={l.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-base font-semibold underline-offset-4 hover:text-coral hover:underline"
                        >
                          {l.label}
                          <ArrowUpRight className="size-4" />
                          <span className="sr-only">(opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </Block>
              </aside>
            </div>
          </div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function Block({ title, small, children }: { title: string; small?: boolean; children: React.ReactNode }) {
  return (
    <section>
      <h3
        className={
          small ? "text-base font-semibold text-coral" : "display-wide mb-6 text-[clamp(1.6rem,2.4vw,2.2rem)]"
        }
      >
        {title}
      </h3>
      <div className={small ? "mt-2" : undefined}>{children}</div>
    </section>
  );
}

function List({ items }: { items: { title: string; body: string }[] }) {
  return (
    <ul className="max-w-[68ch] space-y-7">
      {items.map((h) => (
        <li key={h.title}>
          <p className="display-wide text-xl leading-tight">{h.title}</p>
          <p className="mt-1.5 text-base leading-relaxed text-cream/80">{h.body}</p>
        </li>
      ))}
    </ul>
  );
}
