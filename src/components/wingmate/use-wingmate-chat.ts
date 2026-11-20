"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { answer, modeIntro, topicFromSources } from "@/lib/assistant/engine";
import { personality } from "@/lib/assistant/knowledge";
import type {
  AssistantResponse,
  ChatMessage,
  ConversationState,
  Mode,
  Mood,
  Reply,
  ReplySource,
  SectionId,
} from "@/lib/assistant/types";

const STORAGE_KEY = "pip:chat:v1";
const HISTORY_FOR_MODEL = 10;

type Saved = { messages: ChatMessage[]; state: ConversationState; mode: Mode | null };

let idCounter = 0;
const newId = () => `${Date.now().toString(36)}-${(idCounter++).toString(36)}`;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Is the AI layer configured? Asked once per page load. */
let aiCheck: Promise<boolean> | null = null;
function checkAi(): Promise<boolean> {
  aiCheck ??= fetch("/api/assistant", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : { ai: false }))
    .then((d: { ai?: boolean }) => Boolean(d.ai))
    .catch(() => false);
  return aiCheck;
}

export function useWingmateChat({ section, onMood }: { section: SectionId | null; onMood: (mood: Mood) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [state, setState] = useState<ConversationState>({});
  const [mode, setModeState] = useState<Mode | null>(null);
  const [busy, setBusy] = useState(false);
  const [ai, setAi] = useState<boolean | null>(null);
  const stateRef = useRef(state);
  const messagesRef = useRef(messages);
  const abortRef = useRef<AbortController | null>(null);
  stateRef.current = state;
  messagesRef.current = messages;

  // Restore this tab's conversation, then check whether the AI layer is on.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Saved | null;
      if (saved?.messages?.length) {
        setMessages(saved.messages);
        setState(saved.state ?? {});
        setModeState(saved.mode ?? null);
      }
    } catch {
      /* a corrupt entry just means a fresh conversation */
    }
    void checkAi().then(setAi);
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: messages.slice(-40), state, mode } satisfies Saved));
    } catch {
      /* storage full or blocked: the conversation still works in memory */
    }
  }, [messages, state, mode]);

  const pushPip = useCallback(
    (reply: Reply, source: ReplySource, notice?: string) => {
      setMessages((m) => [
        ...m,
        { id: newId(), role: "pip", text: reply.text, actions: reply.actions, followUps: reply.followUps, source, notice },
      ]);
      const mood = reply.mood ?? "speaking";
      onMood(mood === "pointing" || mood === "excited" ? mood : "speaking");
      window.setTimeout(() => onMood(mood === "excited" ? "happy" : "idle"), mood === "speaking" ? 1400 : 2200);
    },
    [onMood],
  );

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, 600);
      if (!text || busy) return;
      setMessages((m) => [...m, { id: newId(), role: "visitor", text }]);
      setBusy(true);
      onMood("thinking");

      const local = answer({ message: text, state: stateRef.current, mode, section });
      const aiOn = ai ?? (await checkAi());
      if (ai === null) setAi(aiOn);

      // Commands are instant and deterministic; without an AI layer, the notes answer everything.
      if (local.kind === "command" || !aiOn) {
        await wait(420 + Math.random() * 380);
        setState(local.state);
        pushPip(local.reply, local.kind === "command" ? "command" : "notes");
        setBusy(false);
        return;
      }

      const history = messagesRef.current.slice(-HISTORY_FOR_MODEL).map((m) => ({ role: m.role, text: m.text }));
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const timeout = window.setTimeout(() => controller.abort(), 28_000);

      try {
        const res = await fetch("/api/assistant", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: text, history, mode, section }),
          signal: controller.signal,
        });
        const data = (await res.json()) as AssistantResponse;
        if (data.ok && data.reply.text) {
          setState({ ...local.state, topic: topicFromSources(data.reply.sources) ?? local.state.topic });
          pushPip(data.reply, "ai");
        } else {
          if (!data.ok && data.error === "not_configured") setAi(false);
          const notice =
            !data.ok && data.error === "rate_limited"
              ? "You're asking faster than my AI can keep up, so this one comes from my notes."
              : personality.lines.aiResting;
          setState(local.state);
          pushPip(local.reply, "notes", notice);
        }
      } catch {
        if (controller.signal.aborted && abortRef.current !== controller) return; // superseded
        setState(local.state);
        pushPip(local.reply, "notes", personality.lines.aiResting);
      } finally {
        window.clearTimeout(timeout);
        setBusy(false);
      }
    },
    [ai, busy, mode, onMood, pushPip, section],
  );

  const setMode = useCallback(
    (next: Mode) => {
      setModeState(next === "tour" ? null : next);
      const persona = next === "recruiter" ? "recruiter" : next === "engineer" ? "engineer" : next === "curious" ? "curious" : stateRef.current.persona;
      setState((s) => ({ ...s, persona, tourStep: next === "tour" ? 0 : s.tourStep, topic: next === "tour" ? "tour" : s.topic }));
      pushPip(modeIntro(next), "command");
    },
    [pushPip],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setMessages([]);
    setState({});
    setModeState(null);
    setBusy(false);
    onMood("happy");
  }, [onMood]);

  return { messages, send, busy, mode, setMode, reset, ai, state };
}
