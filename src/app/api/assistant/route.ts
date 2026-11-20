/**
 * POST /api/assistant: Pip's AI answers.
 * GET  /api/assistant: whether the AI layer is configured (the UI falls back
 *                      to curated notes when it isn't).
 *
 * The API key never leaves the server. Requests are validated, size-capped
 * and rate limited; only the visitor's question, a short slice of the
 * conversation and the page context are sent to the model.
 */

import { NextResponse, type NextRequest } from "next/server";

import { actionsForSources } from "@/lib/assistant/knowledge";
import type { AssistantRequest, AssistantResponse, Mode, Reply, SectionId } from "@/lib/assistant/types";
import { getProvider, type ProviderTurn } from "@/lib/assistant/server/provider";
import { checkRateLimit } from "@/lib/assistant/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MODES: Mode[] = ["tour", "recruiter", "engineer", "curious"];
const SECTIONS: SectionId[] = ["top", "stack", "projects", "timeline", "principles", "contact"];
const MAX_MESSAGE = 600;
const MAX_HISTORY = 10;
const MAX_TURN = 1_500;

const json = (body: AssistantResponse | { ai: boolean }, status = 200, headers?: HeadersInit) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });

export function GET() {
  return json({ ai: getProvider() !== null });
}

function parse(body: unknown): AssistantRequest | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  if (typeof b.message !== "string") return null;
  const message = b.message.trim();
  if (!message || message.length > MAX_MESSAGE) return null;

  const history: AssistantRequest["history"] = [];
  if (Array.isArray(b.history)) {
    for (const h of b.history.slice(-MAX_HISTORY)) {
      if (!h || typeof h !== "object") return null;
      const { role, text } = h as Record<string, unknown>;
      if ((role !== "visitor" && role !== "pip") || typeof text !== "string") return null;
      history.push({ role, text: text.slice(0, MAX_TURN) });
    }
  }
  const mode = MODES.includes(b.mode as Mode) ? (b.mode as Mode) : null;
  const section = SECTIONS.includes(b.section as SectionId) ? (b.section as SectionId) : null;
  return { message, history, mode, section };
}

/** Pull the trailing [[sources: …]] and [[followups: …]] markers off the model's text. */
function splitMarkers(raw: string): Reply {
  let sources: string[] = [];
  let followUps: string[] = [];
  let text = raw.replace(/\[\[\s*sources?\s*:([^\]]*)\]\]/gi, (_, list: string) => {
    sources = list
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s && s.toLowerCase() !== "none");
    return "";
  });
  text = text.replace(/\[\[\s*follow-?ups?\s*:([^\]]*)\]\]/gi, (_, list: string) => {
    followUps = list
      .split("|")
      .map((s) => s.trim())
      .filter((s) => s.length > 2 && s.length < 90)
      .slice(0, 2);
    return "";
  });
  text = text.replace(/\*\*(.+?)\*\*/g, "$1").trim();
  return { text, sources, followUps, actions: actionsForSources(sources) };
}

export async function POST(request: NextRequest) {
  // Only accept calls from this site's own pages.
  const origin = request.headers.get("origin");
  if (origin) {
    let sameHost = false;
    try {
      sameHost = new URL(origin).host === request.headers.get("host");
    } catch {
      sameHost = false;
    }
    if (!sameHost) return json({ ok: false, error: "invalid" }, 403);
  }

  const provider = getProvider();
  if (!provider) return json({ ok: false, error: "not_configured" }, 503);

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  const limit = checkRateLimit(ip);
  if (!limit.ok) {
    return json({ ok: false, error: "rate_limited", retryAfter: limit.retryAfter }, 429, { "Retry-After": String(limit.retryAfter) });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid" }, 400);
  }
  const input = parse(body);
  if (!input) return json({ ok: false, error: "invalid" }, 400);

  // Conversation slice: must start with a user turn and alternate roles.
  const turns: ProviderTurn[] = [];
  for (const h of input.history) {
    const role = h.role === "visitor" ? "user" : "assistant";
    if (!turns.length && role === "assistant") continue;
    const last = turns[turns.length - 1];
    if (last && last.role === role) last.content += `\n\n${h.text}`;
    else turns.push({ role, content: h.text });
  }
  const context = `[Page context: visitor mode = ${input.mode ?? "none"}; section in view = ${input.section ?? "unknown"}]`;
  const question = `${context}\n\n${input.message}`;
  const tail = turns[turns.length - 1];
  if (tail && tail.role === "user") tail.content += `\n\n${question}`;
  else turns.push({ role: "user", content: question });

  const result = await provider.reply(turns);
  if (!result.ok) {
    const error = result.reason === "refused" ? "refused" : result.reason === "rate_limited" ? "rate_limited" : "upstream";
    return json({ ok: false, error }, result.reason === "rate_limited" ? 429 : 502);
  }

  const reply = splitMarkers(result.text);
  reply.mood = reply.actions?.some((a) => a.type === "case-study") ? "excited" : reply.actions?.length ? "pointing" : "speaking";
  return json({ ok: true, reply, source: "ai" });
}
