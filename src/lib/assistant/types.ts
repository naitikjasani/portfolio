/**
 * Shared types for Pip, the portfolio assistant. Used by the client (UI and
 * local engine) and the server route, so both speak the same shapes.
 */

export type Mode = "tour" | "recruiter" | "engineer" | "curious";

export type Mood = "idle" | "happy" | "thinking" | "speaking" | "excited" | "pointing" | "dizzy";

export type SectionId = "top" | "stack" | "projects" | "timeline" | "principles" | "contact";

export type AssistantAction =
  | { type: "navigate"; target: string; label: string }
  | { type: "link"; href: string; label: string }
  | { type: "case-study"; slug: string; label: string };

export type Reply = {
  text: string;
  actions?: AssistantAction[];
  followUps?: string[];
  mood?: Mood;
  /** Knowledge entries the answer was grounded in. */
  sources?: string[];
};

/** Where a reply came from: the LLM, the curated local engine, or a built-in command. */
export type ReplySource = "ai" | "notes" | "command";

export type ChatMessage = {
  id: string;
  role: "visitor" | "pip";
  text: string;
  actions?: AssistantAction[];
  followUps?: string[];
  source?: ReplySource;
  notice?: string;
};

/** Small conversational memory so follow-ups ("backend", "tell me more") resolve. */
export type ConversationState = {
  topic?: string;
  tourStep?: number;
  persona?: "recruiter" | "engineer" | "student" | "curious";
  surpriseIndex?: number;
  lastFaq?: string;
};

/** Wire format for POST /api/assistant. */
export type AssistantRequest = {
  message: string;
  history: { role: "visitor" | "pip"; text: string }[];
  mode: Mode | null;
  section: SectionId | null;
};

export type AssistantResponse =
  | { ok: true; reply: Reply; source: "ai" }
  | { ok: false; error: "not_configured" | "rate_limited" | "invalid" | "upstream" | "refused"; retryAfter?: number };
