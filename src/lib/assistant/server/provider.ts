/**
 * The AI providers behind Pip, kept behind a tiny interface so the route and
 * the UI never know which model answered.
 *
 * Every provider whose credentials are set joins a chain, tried in this order:
 *   1. Claude (Anthropic SDK)          ANTHROPIC_API_KEY, or ASSISTANT_AI_ENABLED=true
 *   2. Gemini (Google AI Studio, free) GEMINI_API_KEY
 *   3. Groq (free)                     GROQ_API_KEY
 * If one fails or hits its quota, the next one answers. With none set, the UI
 * uses Pip's curated notes. ASSISTANT_AI_ENABLED=false turns all of them off.
 */

import Anthropic from "@anthropic-ai/sdk";

import { SYSTEM_PROMPT } from "@/lib/assistant/server/prompt";

export type ProviderTurn = { role: "user" | "assistant"; content: string };

export type ProviderResult =
  | { ok: true; text: string }
  | { ok: false; reason: "refused" | "rate_limited" | "upstream" };

export interface AssistantProvider {
  readonly name: string;
  reply(turns: ProviderTurn[]): Promise<ProviderResult>;
}

/** Claude via the official Anthropic SDK. Credentials come from the environment only. */
class AnthropicProvider implements AssistantProvider {
  readonly name = "anthropic";
  private client: Anthropic | null = null;
  private model = process.env.ASSISTANT_MODEL || "claude-opus-5-5";

  async reply(turns: ProviderTurn[]): Promise<ProviderResult> {
    try {
      // Created on first use, inside the try: a missing credential becomes a graceful failure.
      this.client ??= new Anthropic({ maxRetries: 1, timeout: 25_000 });
      const response = await this.client.beta.messages.create({
        model: this.model,
        // Answers are short by design; the headroom covers adaptive thinking.
        max_tokens: 4000,
        // Chat answers don't need deep reasoning: low effort keeps them fast and cheap.
        output_config: { effort: "low" },
        // If a safety classifier declines, retry on Anthropic's recommended fallback model.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        // The system prompt is identical for every visitor, so cache it.
        system: [{ type: "text", text: SYSTEM_PROMPT, cache_control: { type: "ephemeral" } }],
        messages: turns,
      });

      if (response.stop_reason === "refusal") return { ok: false, reason: "refused" };

      const text = response.content
        .flatMap((block) => (block.type === "text" ? [block.text] : []))
        .join("\n")
        .trim();
      return text ? { ok: true, text } : { ok: false, reason: "upstream" };
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) return { ok: false, reason: "rate_limited" };
      if (error instanceof Anthropic.APIError) {
        console.error(`[assistant] anthropic error ${error.status ?? "?"}: ${error.message}`);
        return { ok: false, reason: "upstream" };
      }
      console.error("[assistant] anthropic failure", error);
      return { ok: false, reason: "upstream" };
    }
  }
}

type ChatCompletion = {
  choices?: { finish_reason?: string | null; message?: { content?: string | null } }[];
};

/** Any OpenAI-style chat completions endpoint (Gemini and Groq both offer one). */
class OpenAICompatibleProvider implements AssistantProvider {
  constructor(
    readonly name: string,
    private readonly endpoint: string,
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  async reply(turns: ProviderTurn[]): Promise<ProviderResult> {
    try {
      const res = await fetch(this.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.apiKey}` },
        body: JSON.stringify({
          model: this.model,
          messages: [{ role: "system", content: SYSTEM_PROMPT }, ...turns],
          // Short answers; the headroom covers the model's reasoning tokens.
          max_tokens: 2048,
          reasoning_effort: "low",
        }),
        signal: AbortSignal.timeout(20_000),
      });

      if (res.status === 429) return { ok: false, reason: "rate_limited" };
      if (!res.ok) {
        const detail = (await res.text().catch(() => "")).slice(0, 300);
        console.error(`[assistant] ${this.name} error ${res.status}: ${detail}`);
        return { ok: false, reason: "upstream" };
      }

      const data = (await res.json()) as ChatCompletion;
      const choice = data.choices?.[0];
      if (choice?.finish_reason === "content_filter") return { ok: false, reason: "refused" };
      const text = choice?.message?.content?.trim();
      return text ? { ok: true, text } : { ok: false, reason: "upstream" };
    } catch (error) {
      console.error(`[assistant] ${this.name} failure`, error);
      return { ok: false, reason: "upstream" };
    }
  }
}

/** Tries each provider in turn and returns the first answer. */
class ChainProvider implements AssistantProvider {
  readonly name: string;

  constructor(private readonly providers: AssistantProvider[]) {
    this.name = providers.map((p) => p.name).join(" > ");
  }

  async reply(turns: ProviderTurn[]): Promise<ProviderResult> {
    const reasons: Exclude<ProviderResult, { ok: true }>["reason"][] = [];
    for (const provider of this.providers) {
      const result = await provider.reply(turns);
      if (result.ok) return result;
      reasons.push(result.reason);
    }
    // Report the most useful failure: a quota the visitor can wait out, then a refusal.
    if (reasons.every((r) => r === "rate_limited")) return { ok: false, reason: "rate_limited" };
    if (reasons.includes("refused")) return { ok: false, reason: "refused" };
    return { ok: false, reason: "upstream" };
  }
}

let provider: AssistantProvider | null | undefined;

/** The configured provider chain, or null when no credentials are set (the UI then uses curated notes). */
export function getProvider(): AssistantProvider | null {
  if (provider !== undefined) return provider;
  const env = process.env;
  const flag = env.ASSISTANT_AI_ENABLED;
  if (flag === "false") return (provider = null);

  const chain: AssistantProvider[] = [];
  // "true" lets the Anthropic SDK resolve credentials itself (env vars, an `ant auth login`
  // profile, or workload identity); otherwise Claude joins only when a key is present.
  if (flag === "true" || env.ANTHROPIC_API_KEY || env.ANTHROPIC_AUTH_TOKEN) {
    chain.push(new AnthropicProvider());
  }
  if (env.GEMINI_API_KEY) {
    chain.push(
      new OpenAICompatibleProvider(
        "gemini",
        "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
        env.GEMINI_API_KEY,
        env.GEMINI_MODEL || "gemini-3.8-flash",
      ),
    );
  }
  if (env.GROQ_API_KEY) {
    chain.push(
      new OpenAICompatibleProvider(
        "groq",
        "https://api.groq.com/openai/v1/chat/completions",
        env.GROQ_API_KEY,
        env.GROQ_MODEL || "openai/gpt-oss-120b",
      ),
    );
  }

  provider = chain.length === 0 ? null : chain.length === 1 ? chain[0] : new ChainProvider(chain);
  return provider;
}
