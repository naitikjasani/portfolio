"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { CornerDownLeft, LayoutGrid, List, RotateCcw } from "lucide-react";

import { techGroups } from "@/lib/data";
import { scanText } from "@/lib/skill-match";
import { cn } from "@/lib/utils";
import { useSkillMatch } from "@/components/skills/skill-match-context";
import { Flip, gsap, prefersReducedMotion } from "@/components/motion/gsap";
import { SectionTitle } from "@/components/site/section-title";

type View = "grid" | "list";
const tiles = techGroups.flatMap((g) => g.items.map((item) => ({ ...item, group: g.id, groupLabel: g.label })));

/**
 * The stack as one rearrangeable field. Filtering and switching views are both
 * Flip transitions: every tile animates from where it was to where it now is.
 */
export function Stack() {
  const match = useSkillMatch();
  const [filter, setFilter] = useState<string>("all");
  const [view, setView] = useState<View>("grid");
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  // Phones show a dozen tiles until asked; desktops always show the whole field.
  const [expanded, setExpanded] = useState(false);
  const MOBILE_PREVIEW = 12;
  const field = useRef<HTMLDivElement>(null);
  const flipState = useRef<Flip.FlipState | null>(null);

  // Capture positions before React re-renders, then animate from them after.
  const change = (fn: () => void) => {
    if (field.current && !prefersReducedMotion()) {
      flipState.current = Flip.getState(field.current.querySelectorAll("[data-tile]"));
    }
    fn();
  };

  useLayoutEffect(() => {
    if (!flipState.current) return;
    Flip.from(flipState.current, {
      duration: 0.7,
      ease: "power3.inOut",
      absolute: true,
      stagger: 0.008,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.5 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.3 }),
    });
    flipState.current = null;
  }, [filter, view]);

  const submit = (text: string) => {
    const value = text.trim();
    if (!value || !match) return;
    const parts = value.split(/[,;\n/|]+/).map((p) => p.trim()).filter(Boolean);
    const isList = parts.length > 1 && parts.every((p) => p.split(/\s+/).length <= 3);
    if (isList || value.split(/\s+/).length <= 3) {
      setHint(null);
      match.addMany(isList ? parts : [value]);
    } else {
      const terms = scanText(value);
      setHint(terms.length ? null : "No skills I recognise in that text. Try a list like “Java, Kafka, Redis”.");
      match.addMany(terms);
    }
    setDraft("");
  };

  const results = match?.results ?? [];
  const matched = results.filter((r) => r.skill);
  const gaps = results.filter((r) => !r.skill);

  return (
    <section
      id="stack"
      className="theme-cream relative scroll-mt-16 pb-[clamp(5rem,10vw,9rem)] pt-[clamp(3rem,6vw,6rem)]"
    >
      <div className="bleed">
        <SectionTitle
          title="The stack"
          intro="Grouped by the job each tool does in a system. Filter it, switch the view, or paste a job description to see where I've actually used what you need."
        />

        {/* Stack Match */}
        <div className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start lg:gap-10">
          <form
            className="flex items-center gap-2 rounded-full border-2 border-navy bg-cream pl-5 pr-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              submit(draft);
            }}
          >
            <label htmlFor="stack-match-input" className="sr-only">
              Add a skill or paste a job description
            </label>
            <input
              id="stack-match-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onPaste={(e) => {
                const text = e.clipboardData.getData("text");
                if (text.trim().split(/\s+/).length > 3) {
                  e.preventDefault();
                  submit(text);
                }
              }}
              placeholder="Paste a job description, or type “Java, Redis”"
              className="h-14 min-w-0 flex-1 bg-transparent text-base text-navy outline-none placeholder:text-navy/55 focus-visible:outline-none"
            />
            <button
              type="submit"
              aria-label="Check skills"
              className="grid size-10 place-items-center rounded-full bg-navy text-cream transition-colors hover:bg-coral hover:text-navy"
            >
              <CornerDownLeft className="size-4" />
            </button>
          </form>

          <div aria-live="polite" className="min-h-14 text-base leading-relaxed">
            {results.length === 0 ? (
              <p className="pt-3 text-navy/75">{hint ?? "Matches light up below and across the projects."}</p>
            ) : (
              <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2 pt-1">
                <p>
                  <span className="display text-5xl">
                    {matched.length} of {results.length}
                  </span>{" "}
                  <span className="text-navy/75">matched</span>
                </p>
                {gaps.length ? <p className="text-navy/75">Not yet: {gaps.map((g) => g.term).join(", ")}</p> : null}
                {matched.length ? (
                  <button
                    type="button"
                    onClick={() =>
                      window.dispatchEvent(
                        new CustomEvent("wingmate:ask", {
                          detail: {
                            question:
                              matched.length === 1
                                ? `What has he built with ${matched[0].skill}?`
                                : `What has he built with ${matched
                                    .slice(0, 4)
                                    .map((m) => m.skill)
                                    .join(", ")}?`,
                          },
                        }),
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-full bg-navy px-3 py-1 text-sm font-semibold text-cream hover:bg-coral hover:text-navy"
                  >
                    Ask Pip what he built with these
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    match?.clear();
                    setHint(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
                >
                  <RotateCcw className="size-3.5" />
                  Clear
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t-2 border-navy pt-5">
          <div role="group" aria-label="Filter by area" className="flex flex-wrap gap-1.5">
            {[{ id: "all", label: "Everything" }, ...techGroups].map((g) => (
              <button
                key={g.id}
                type="button"
                aria-pressed={filter === g.id}
                onClick={() => change(() => setFilter(g.id))}
                className={cn(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  filter === g.id ? "bg-navy text-cream" : "text-navy/75 hover:bg-navy/10 hover:text-navy",
                )}
              >
                {g.label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Layout" className="flex rounded-full border border-navy/25 p-1">
            {(
              [
                { id: "grid", icon: LayoutGrid, label: "Grid" },
                { id: "list", icon: List, label: "List" },
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                aria-pressed={view === v.id}
                onClick={() => change(() => setView(v.id))}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium",
                  view === v.id ? "bg-navy text-cream" : "text-navy/70 hover:text-navy",
                )}
              >
                <v.icon className="size-4" />
                {v.label}
              </button>
            ))}
          </div>
        </div>

        {/* The field */}
        <div
          ref={field}
          className={cn(
            "relative mt-6",
            view === "grid"
              ? "grid grid-cols-2 gap-px border border-navy/15 bg-navy/15 sm:grid-cols-3 lg:grid-cols-6 2xl:grid-cols-8"
              : "flex flex-col border-t border-navy/15",
          )}
        >
          {tiles.map((t, i) => {
            const lit = match?.selected.has(t.name) ?? false;
            const shown = filter === "all" || filter === t.group;
            const collapsed = filter === "all" && !expanded && !lit && i >= MOBILE_PREVIEW;
            return (
              <button
                key={t.name}
                type="button"
                data-tile
                data-flip-id={t.name}
                aria-pressed={lit}
                onClick={() => match?.toggle(t.name)}
                className={cn(
                  "text-left transition-colors duration-300",
                  view === "grid"
                    ? "flex min-h-[7.5rem] flex-col justify-between gap-3 p-4"
                    : "grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-navy/15 px-2 py-4 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_auto]",
                  lit
                    ? "bg-coral text-navy"
                    : view === "grid"
                      ? "bg-cream hover:bg-navy hover:text-cream"
                      : "hover:bg-navy/5",
                  // Last, so tailwind-merge lets these win over the flex/grid display classes above.
                  shown && collapsed && "max-lg:hidden",
                  !shown && "hidden",
                )}
              >
                <span className={cn("display-wide", view === "grid" ? "text-[1.3rem] leading-tight" : "text-xl")}>
                  {t.name}
                </span>
                <span className={cn("text-sm leading-snug opacity-75", view === "list" && "hidden sm:block")}>
                  {t.note}
                </span>
                {view === "list" ? <span className="text-sm opacity-60">{t.groupLabel}</span> : null}
              </button>
            );
          })}
        </div>
        {filter === "all" && !expanded ? (
          <button
            type="button"
            onClick={() => setExpanded(true)}
            className="mt-4 w-full rounded-full border-2 border-navy py-3 text-base font-semibold lg:hidden"
          >
            Show all {tiles.length}
          </button>
        ) : null}
      </div>
    </section>
  );
}
