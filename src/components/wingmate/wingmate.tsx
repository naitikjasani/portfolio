"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import guide from "@/data/assistant/guide.json";
import personality from "@/data/assistant/personality.json";
import type { AssistantAction, Mode, Mood, SectionId } from "@/lib/assistant/types";
import { useScrollSpy } from "@/hooks/use-scroll-spy";
import { useScrollTo } from "@/components/motion/smooth-scroll";
import { prefersReducedMotion } from "@/components/motion/gsap";
import { Pip } from "@/components/wingmate/pip";
import type { PanelProps } from "@/components/wingmate/panel";

// The panel (and the knowledge base behind it) loads only when someone opens it.
const Panel = dynamic(() => import("@/components/wingmate/panel"), { ssr: false });

const SECTIONS: SectionId[] = ["stack", "projects", "timeline", "principles", "contact"];
const MET_KEY = "pip:met";

type Bubble = { text: string; welcome?: boolean } | null;

/**
 * Pip's home: a floating character bottom-right, a speech bubble, and the
 * conversation panel. Section-aware (suggestions follow what's on screen),
 * cursor-aware on desktop, and quiet unless invited.
 */
export function Wingmate() {
  const active = useScrollSpy(SECTIONS, 96) as SectionId | null;
  const section: SectionId = active ?? "top";
  const scrollTo = useScrollTo();

  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mood, setMood] = useState<Mood>("idle");
  const [hover, setHover] = useState(false);
  const [bubble, setBubble] = useState<Bubble>(null);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [pending, setPending] = useState<PanelProps["pending"]>(null);
  const launcher = useRef<HTMLButtonElement>(null);
  const clicks = useRef<number[]>([]);
  const moodTimer = useRef<number | undefined>(undefined);

  const flash = useCallback((m: Mood, ms = 1600) => {
    window.clearTimeout(moodTimer.current);
    setMood(m);
    moodTimer.current = window.setTimeout(() => setMood("idle"), ms);
  }, []);

  const openPanel = useCallback((next?: PanelProps["pending"]) => {
    setLoaded(true);
    setOpen(true);
    setBubble(null);
    if (next) setPending(next);
    try {
      localStorage.setItem(MET_KEY, "1");
    } catch {
      /* private mode */
    }
  }, []);

  const minimize = useCallback(() => {
    setOpen(false);
    window.setTimeout(() => launcher.current?.focus({ preventScroll: true }), 50);
  }, []);

  // First visit: a short hello after the hero has had its moment.
  useEffect(() => {
    let met = false;
    try {
      met = localStorage.getItem(MET_KEY) === "1";
    } catch {
      met = true;
    }
    if (met) return;
    const show = window.setTimeout(() => {
      setBubble({ text: personality.greetings.firstVisit, welcome: true });
      flash("happy", 2400);
    }, 2600);
    const hide = window.setTimeout(() => setBubble((b) => (b?.welcome ? null : b)), 16000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [flash]);

  // Eyes follow the cursor (desktop, motion allowed), throttled to animation frames.
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = launcher.current?.getBoundingClientRect();
        if (!r) return;
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.max(Math.hypot(dx, dy), 1);
        const reach = Math.min(d / 400, 1);
        setLook({ x: (dx / d) * reach, y: (dy / d) * reach });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Other parts of the page can ask Pip a question (e.g. the Stack section).
  useEffect(() => {
    const onAsk = (e: Event) => {
      const text = (e as CustomEvent<{ question: string }>).detail?.question;
      if (text) openPanel({ kind: "ask", text });
    };
    window.addEventListener("wingmate:ask", onAsk);
    return () => window.removeEventListener("wingmate:ask", onAsk);
  }, [openPanel]);

  const onLauncherClick = () => {
    // Easter egg: five quick clicks make Pip dizzy.
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 2000), now];
    if (clicks.current.length >= 5) {
      clicks.current = [];
      flash("dizzy", 1800);
      return;
    }
    if (open) minimize();
    else openPanel();
  };

  const onAction = useCallback(
    (action: AssistantAction) => {
      if (action.type === "navigate") {
        flash("pointing", 1800);
        scrollTo(action.target);
        // On phones the panel covers the page: step aside so the section is visible.
        if (window.matchMedia("(max-width: 1023px)").matches) setOpen(false);
      } else if (action.type === "case-study") {
        flash("excited", 1800);
        window.dispatchEvent(new CustomEvent("wingmate:open-case-study", { detail: { slug: action.slug } }));
        setOpen(false);
      }
    },
    [flash, scrollTo],
  );

  const hint = hover && !open && !bubble ? guide.sections[section].bubble : null;
  const shownMood: Mood = mood !== "idle" ? mood : hover ? "happy" : "idle";

  return (
    <>
      {loaded ? (
        <Panel
          open={open}
          expanded={expanded}
          section={section}
          mood={shownMood}
          onMood={setMood}
          onMinimize={minimize}
          onToggleExpand={() => setExpanded((v) => !v)}
          onAction={onAction}
          pending={pending}
          onPendingHandled={() => setPending(null)}
        />
      ) : null}

      <div
        className={cn(
          "wingmate fixed right-4 z-40 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] lg:bottom-6 lg:right-6",
          open && "max-lg:hidden",
        )}
      >
        {bubble || hint ? (
          <div
            role={bubble ? "status" : undefined}
            className="wm-speech absolute bottom-full right-0 mb-3 w-[min(19rem,calc(100vw-2rem))] rounded-2xl border border-navy/15 bg-cream p-4 text-sm leading-relaxed text-navy shadow-[0_18px_50px_-18px_rgba(16,37,62,0.55)]"
          >
            <p className="pr-5">{bubble?.text ?? hint}</p>
            {bubble?.welcome ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" onClick={() => openPanel({ kind: "mode", mode: "tour" })} className="rounded-full bg-navy px-3 py-1.5 text-xs font-semibold text-cream hover:bg-coral hover:text-navy">
                  Quick tour
                </button>
                <button
                  type="button"
                  onClick={() => openPanel({ kind: "mode", mode: "engineer" as Mode })}
                  className="rounded-full border border-navy/30 px-3 py-1.5 text-xs font-semibold hover:border-navy"
                >
                  Inspect the engineering
                </button>
              </div>
            ) : null}
            {bubble ? (
              <button type="button" onClick={() => setBubble(null)} aria-label="Dismiss message" className="absolute right-2.5 top-2.5 rounded-full p-1 text-navy/60 hover:text-navy">
                <X className="size-3.5" />
              </button>
            ) : null}
          </div>
        ) : null}

        <button
          ref={launcher}
          type="button"
          onClick={onLauncherClick}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onFocus={() => setHover(true)}
          onBlur={() => setHover(false)}
          aria-expanded={open}
          aria-controls={loaded ? "wingmate-panel" : undefined}
          aria-label={open ? "Minimise Pip, the portfolio assistant" : "Open Pip, Naitik's portfolio assistant"}
          className="wm-launcher group grid size-16 place-items-center rounded-full lg:size-[4.5rem]"
        >
          <Pip mood={shownMood} look={look} className="pip-float size-14 lg:size-16" />
        </button>
      </div>
    </>
  );
}
