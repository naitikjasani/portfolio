"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUpLeft,
  BookOpen,
  Download,
  ExternalLink,
  Mail,
  Maximize2,
  Minimize2,
  Minus,
  RotateCcw,
  SendHorizontal,
  Sparkles,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { personality } from "@/lib/assistant/knowledge";
import { sectionChips } from "@/lib/assistant/engine";
import type { AssistantAction, Mode, Mood, SectionId } from "@/lib/assistant/types";
import { Pip } from "@/components/wingmate/pip";
import { useWingmateChat } from "@/components/wingmate/use-wingmate-chat";

const MODES: { id: Mode; label: string }[] = [
  { id: "tour", label: "Tour" },
  { id: "recruiter", label: "Recruiter" },
  { id: "engineer", label: "Engineer" },
  { id: "curious", label: "Curious" },
];

export type PanelProps = {
  open: boolean;
  expanded: boolean;
  section: SectionId | null;
  mood: Mood;
  onMood: (mood: Mood) => void;
  onMinimize: () => void;
  onToggleExpand: () => void;
  onAction: (action: AssistantAction) => void;
  /** A question or mode queued from outside the panel (welcome bubble, Stack). */
  pending: { kind: "ask"; text: string } | { kind: "mode"; mode: Mode } | null;
  onPendingHandled: () => void;
};

/** The conversation panel. Loaded on first open, then kept mounted so the chat survives minimising. */
export default function Panel({
  open,
  expanded,
  section,
  mood,
  onMood,
  onMinimize,
  onToggleExpand,
  onAction,
  pending,
  onPendingHandled,
}: PanelProps) {
  const chat = useWingmateChat({ section, onMood });
  const [draft, setDraft] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const log = useRef<HTMLDivElement>(null);

  // Handle anything queued from outside exactly once, even if this re-renders first.
  const handled = useRef<PanelProps["pending"]>(null);
  useEffect(() => {
    if (!pending || handled.current === pending) return;
    handled.current = pending;
    if (pending.kind === "ask") void chat.send(pending.text);
    else chat.setMode(pending.mode);
    onPendingHandled();
  }, [pending, chat, onPendingHandled]);

  useEffect(() => {
    if (open) {
      const t = window.setTimeout(() => input.current?.focus({ preventScroll: true }), 220);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [chat.messages.length, chat.busy]);

  // Suggestions follow the conversation, until the visitor scrolls somewhere new;
  // then they follow the section on screen.
  const last = [...chat.messages].reverse().find((m) => m.role === "pip");
  const [sectionAtReply, setSectionAtReply] = useState<SectionId | null>(section);
  useEffect(() => setSectionAtReply(section), [last?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const followConversation = Boolean(last?.followUps?.length) && sectionAtReply === section;
  const chips = Array.from(
    new Set([...(followConversation ? last!.followUps! : sectionChips(section, chat.mode)), "Surprise me"]),
  ).slice(0, 5);

  const submit = (text: string) => {
    if (!text.trim()) return;
    void chat.send(text);
    setDraft("");
  };

  const sourceNote =
    chat.ai === null
      ? "Connecting…"
      : chat.ai
        ? "AI answers, grounded in Naitik's verified notes"
        : "Answering from Naitik's curated notes (AI not connected)";

  return (
    <section
      id="wingmate-panel"
      role="dialog"
      aria-modal="false"
      aria-label="Pip, Naitik's portfolio assistant"
      hidden={!open}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onMinimize();
        }
      }}
      className={cn(
        "wingmate-panel theme-navy fixed z-[45] flex flex-col overflow-hidden rounded-[1.75rem] border border-cream/15 shadow-[0_24px_80px_-20px_rgba(16,37,62,0.6)]",
        "inset-x-2 bottom-2 h-[min(80dvh,660px)]",
        "lg:inset-x-auto lg:bottom-28 lg:right-6",
        expanded ? "lg:h-[calc(100dvh-9rem)] lg:w-[min(640px,calc(100vw-3rem))]" : "lg:h-[min(620px,calc(100dvh-9rem))] lg:w-[400px]",
      )}
    >
      {/* Header */}
      <header className="flex items-center gap-3 border-b border-cream/12 px-4 py-3">
        <Pip mood={mood} className="size-11 shrink-0" />
        <div className="min-w-0 flex-1">
          <p className="display-wide text-lg leading-tight">{personality.name}</p>
          <p className="truncate text-xs text-cream/70">{personality.tagline} · AI assistant</p>
        </div>
        <button type="button" onClick={chat.reset} aria-label="Start over" className="wm-icon-btn">
          <RotateCcw className="size-4" />
        </button>
        <button type="button" onClick={onToggleExpand} aria-label={expanded ? "Shrink panel" : "Expand panel"} className="wm-icon-btn max-lg:hidden">
          {expanded ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
        </button>
        <button type="button" onClick={onMinimize} aria-label="Minimise assistant" className="wm-icon-btn">
          <Minus className="size-4" />
        </button>
      </header>

      {/* Modes: different ways to explore the same person */}
      <div role="group" aria-label="Explore as" className="flex gap-1.5 overflow-x-auto px-4 pt-3 no-scrollbar">
        {MODES.map((m) => {
          const active = m.id === "tour" ? chat.state.tourStep !== undefined : chat.mode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              aria-pressed={active}
              onClick={() => chat.setMode(m.id)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition-colors",
                active ? "bg-coral text-navy" : "bg-cream/8 text-cream/80 hover:bg-cream/15 hover:text-cream",
              )}
            >
              {m.label}
            </button>
          );
        })}
      </div>

      {/* Conversation */}
      <div ref={log} className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4" data-lenis-prevent aria-live="polite">
        {chat.messages.length === 0 ? (
          <div className="space-y-3">
            <p className="wm-bubble-pip">{personality.greetings.open}</p>
            <div className="flex flex-wrap gap-2">
              {(["recruiter", "engineer", "curious", "tour"] as Mode[]).map((m) => (
                <button key={m} type="button" onClick={() => chat.setMode(m)} className="wm-chip">
                  {m === "recruiter" ? "I'm a recruiter" : m === "engineer" ? "I'm an engineer" : m === "curious" ? "Just curious" : "Give me the tour"}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {chat.messages.map((m) =>
          m.role === "visitor" ? (
            <p key={m.id} className="wm-bubble-visitor">
              {m.text}
            </p>
          ) : (
            <div key={m.id} className="space-y-2">
              {m.notice ? <p className="text-xs text-cream/60">{m.notice}</p> : null}
              <p className="wm-bubble-pip whitespace-pre-line">{m.text}</p>
              {m.actions?.length ? (
                <div className="flex flex-wrap gap-2">
                  {m.actions.map((a) => (
                    <ActionButton key={`${m.id}-${a.label}`} action={a} onAction={onAction} />
                  ))}
                </div>
              ) : null}
            </div>
          ),
        )}

        {chat.busy ? (
          <div className="flex items-center gap-2" aria-label="Pip is thinking">
            <span className="wm-bubble-pip inline-flex gap-1.5 py-3">
              <span className="wm-typing" />
              <span className="wm-typing [animation-delay:120ms]" />
              <span className="wm-typing [animation-delay:240ms]" />
            </span>
          </div>
        ) : null}
      </div>

      {/* Suggestions + input */}
      <div className="border-t border-cream/12 px-4 pb-3 pt-3">
        <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 no-scrollbar" role="group" aria-label="Suggested questions">
          {chips.map((c) => (
            <button key={c} type="button" disabled={chat.busy} onClick={() => submit(c)} className="wm-chip shrink-0">
              {c === "Surprise me" ? <Sparkles className="size-3.5" /> : null}
              {c}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(draft);
          }}
          className="flex items-center gap-2 rounded-full border border-cream/25 bg-cream/5 pl-4 pr-1.5 focus-within:border-coral"
        >
          <label htmlFor="wingmate-input" className="sr-only">
            Ask Pip about Naitik
          </label>
          <input
            ref={input}
            id="wingmate-input"
            value={draft}
            maxLength={600}
            autoComplete="off"
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about his work, projects, stack…"
            className="h-11 min-w-0 flex-1 bg-transparent text-sm text-cream outline-none placeholder:text-cream/50 focus-visible:outline-none"
          />
          <button
            type="submit"
            disabled={!draft.trim() || chat.busy}
            aria-label="Send"
            className="grid size-9 place-items-center rounded-full bg-coral text-navy transition-opacity disabled:opacity-40"
          >
            <SendHorizontal className="size-4" />
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] text-cream/55">{sourceNote}</p>
      </div>
    </section>
  );
}

function ActionButton({ action, onAction }: { action: AssistantAction; onAction: (a: AssistantAction) => void }) {
  if (action.type === "link") {
    const external = /^https?:/.test(action.href);
    const Icon = action.href.endsWith(".pdf") ? Download : action.href.startsWith("mailto:") ? Mail : ExternalLink;
    return (
      <a
        href={action.href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        download={action.href.endsWith(".pdf") ? true : undefined}
        className="wm-action"
      >
        <Icon className="size-3.5" />
        {action.label}
        {external ? <span className="sr-only">(opens in a new tab)</span> : null}
      </a>
    );
  }
  const Icon = action.type === "case-study" ? BookOpen : ArrowUpLeft;
  return (
    <button type="button" onClick={() => onAction(action)} className="wm-action">
      <Icon className="size-3.5" />
      {action.label}
    </button>
  );
}
