"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { leadership, timeline } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Draggable, gsap, InertiaPlugin, useGSAP, prefersReducedMotion } from "@/components/motion/gsap";
import { SectionTitle } from "@/components/site/section-title";

const kindStyle: Record<(typeof timeline)[number]["kind"], string> = {
  Work: "bg-coral text-navy",
  Internship: "bg-cream text-navy",
  Education: "border border-cream/40 text-cream",
  Project: "border border-coral text-coral",
};

/**
 * Chronological rail. On large screens you drag it (with inertia, snapping to
 * entries) and the cards lean into the motion; on smaller screens it's a plain
 * vertical list.
 */
export function Timeline() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLOListElement>(null);
  const api = useRef<{ go: (dir: 1 | -1) => void }>({ go: () => {} });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const el = rail.current!;
        const items = gsap.utils.toArray<HTMLElement>("[data-entry]", el);
        const tilt = items.map((c) => gsap.quickTo(c, "rotationY", { duration: 0.6, ease: "power3.out" }));
        const fill = gsap.quickSetter("[data-progress]", "scaleX");
        const bounds = () => ({ minX: Math.min(0, el.parentElement!.clientWidth - el.scrollWidth), maxX: 0 });
        const snapPoints = () => items.map((c) => Math.max(bounds().minX, -c.offsetLeft));

        const onMove = function (this: Draggable) {
          const b = bounds();
          fill(b.minX ? this.x / b.minX : 1);
          if (prefersReducedMotion()) return;
          const v = InertiaPlugin.getVelocity(el, "x") || 0;
          const lean = gsap.utils.clamp(-14, 14, -v / 90);
          tilt.forEach((t) => t(lean));
        };

        const [drag] = Draggable.create(el, {
          type: "x",
          bounds: bounds(),
          inertia: true,
          edgeResistance: 0.85,
          dragClickables: false,
          cursor: "grab",
          activeCursor: "grabbing",
          snap: { x: (v: number) => gsap.utils.snap(snapPoints(), v) },
          onPress() {
            InertiaPlugin.track(el, "x");
          },
          onDrag: onMove,
          onThrowUpdate: onMove,
          onThrowComplete: () => tilt.forEach((t) => t(0)),
          onRelease() {
            if (!this.tween) tilt.forEach((t) => t(0));
          },
        });
        fill(0);

        api.current.go = (dir) => {
          const points = snapPoints();
          const x = gsap.getProperty(el, "x") as number;
          const i = points.reduce((best, p, k) => (Math.abs(p - x) < Math.abs(points[best] - x) ? k : best), 0);
          const target = points[gsap.utils.clamp(0, points.length - 1, i + dir)];
          gsap.to(el, {
            x: target,
            duration: prefersReducedMotion() ? 0 : 0.8,
            ease: "power3.inOut",
            onUpdate: () => {
              drag.update();
              const b = bounds();
              fill(b.minX ? (gsap.getProperty(el, "x") as number) / b.minX : 1);
            },
          });
        };

        const onResize = () => drag.applyBounds(bounds());
        window.addEventListener("resize", onResize);
        return () => {
          window.removeEventListener("resize", onResize);
          drag.kill();
          gsap.set(el, { clearProps: "transform" });
          api.current.go = () => {};
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section id="timeline" ref={root} className="theme-navy relative scroll-mt-16 overflow-hidden py-[clamp(4rem,8vw,8rem)]">
      <div className="bleed">
        <SectionTitle
          title="Timeline"
          intro="Work, study and the projects in between, in order. Drag the rail on a large screen; it leans as it moves."
        />

        <div className="mt-10 hidden items-center gap-6 lg:flex">
          <div className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-cream/15" aria-hidden>
            <span data-progress className="absolute inset-0 origin-left rounded-full bg-coral" />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => api.current.go(-1)}
              aria-label="Earlier"
              className="grid size-12 place-items-center rounded-full border-2 border-cream/60 transition-colors hover:bg-cream hover:text-navy"
            >
              <ArrowLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => api.current.go(1)}
              aria-label="Later"
              className="grid size-12 place-items-center rounded-full bg-coral text-navy transition-colors hover:bg-cream"
            >
              <ArrowRight className="size-5" />
            </button>
          </div>
        </div>

        <div className="mt-8 [perspective:1400px] lg:-mr-[var(--gutter)]">
          <ol
            ref={rail}
            tabIndex={0}
            aria-label="Career timeline"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") api.current.go(1);
              if (e.key === "ArrowLeft") api.current.go(-1);
            }}
            className="flex flex-col gap-5 lg:w-max lg:flex-row lg:pr-[var(--gutter)] [transform-style:preserve-3d]"
          >
            {timeline.map((t, i) => (
              <li
                key={`${t.date}-${t.title}`}
                data-entry
                className="relative flex flex-col rounded-[1.75rem] border border-cream/15 bg-cream/[0.04] p-7 lg:w-[25rem] lg:min-h-[27rem]"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="display text-5xl">{t.date}</span>
                  <span className={cn("rounded-full px-3 py-1 text-sm font-semibold", kindStyle[t.kind])}>{t.kind}</span>
                </div>
                <h3 className="mt-6 text-xl font-semibold leading-snug">{t.title}</h3>
                <p className="mt-1 text-base text-cream/70">{t.org}</p>
                <p className="mt-4 text-base leading-relaxed text-cream/85">{t.body}</p>
                {t.points ? (
                  <ul className="mt-5 space-y-1.5 border-t border-cream/15 pt-4">
                    {t.points.map((p) => (
                      <li key={p} className="relative pl-4 text-sm leading-relaxed text-cream/80">
                        <span className="absolute left-0 top-[0.6em] size-1.5 rounded-full bg-coral" aria-hidden />
                        {p}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {i === timeline.length - 1 ? null : (
                  <span className="absolute -right-5 top-12 hidden h-px w-5 bg-cream/25 lg:block" aria-hidden />
                )}
              </li>
            ))}
          </ol>
        </div>

        <p className="mt-10 max-w-[70ch] text-base leading-relaxed text-cream/70">
          Alongside study: {leadership.map((l) => `${l.role.toLowerCase()}, ${l.org}`).join("; ")}.
        </p>
      </div>
    </section>
  );
}
