/**
 * The AI provider behind Pip. Kept behind a tiny interface so another provider
 * can be dropped in without touching the route or the UI.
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
        console.error(`[assistant] provider error ${error.status ?? "?"}: ${error.message}`);
        return { ok: false, reason: "upstream" };
      }
      console.error("[assistant] provider failure", error);
      return { ok: false, reason: "upstream" };
    }
  }
}

let provider: AssistantProvider | null | undefined;

/** The configured provider, or null when no credentials are set (the UI then uses curated notes). */
export function getProvider(): AssistantProvider | null {
  if (provider !== undefined) return provider;
  // "false" turns the AI off; "true" turns it on and lets the SDK resolve credentials itself
  // (env vars, an `ant auth login` profile, or workload identity). Unset: on when a key is present.
  const flag = process.env.ASSISTANT_AI_ENABLED;
  const hasKey = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
  const enabled = flag === "true" || (flag !== "false" && hasKey);
  provider = enabled ? new AnthropicProvider() : null;
  return provider;
}
