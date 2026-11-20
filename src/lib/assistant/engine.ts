/**
 * Pip's local engine: answers from the curated knowledge base with no model
 * involved. It powers three things:
 *   1. Instant commands (tour, surprise me, modes, résumé and contact links,
 *      easter eggs), even when the AI layer is connected.
 *   2. The whole conversation when no AI provider is configured.
 *   3. A graceful fallback when the AI call fails.
 *
 * It is deliberately honest: when nothing in the notes matches, it says so
 * instead of improvising.
 */

import { techGroups } from "@/lib/data";
import type { AssistantAction, ConversationState, Mode, Mood, Reply, SectionId } from "@/lib/assistant/types";
import { facts, faq, gapTerms, guide, knowledge, personality, type FaqEntry } from "@/lib/assistant/knowledge";

export type EngineResult = {
  reply: Reply;
  state: ConversationState;
  /** "command" replies are always answered locally; others may go to the model. */
  kind: "command" | "faq" | "retrieval" | "none";
};

type Input = { message: string; state: ConversationState; mode: Mode | null; section: SectionId | null };

const normalize = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9+#./' -]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;

/** Whole-word (or whole-phrase) match against padded, normalized text. */
const has = (text: string, phrase: string) => text.includes(` ${phrase.toLowerCase()} `);
const pick = <T,>(list: T[], seed = Date.now()) => list[seed % list.length];

const STOP = new Set(
  "a an the is are was were be been do does did of to in on for with and or at by about from his him he me my i you your it this that what which who how can could would should tell show give please any some has have had ever".split(" "),
);
/** Words too common in the notes to carry meaning on their own. */
const GENERIC = new Set("naitik engineer engineering software work worked experience team ten built build used use using".split(" "));

function tokens(text: string): string[] {
  return text
    .split(/[^a-z0-9+#.]+/)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map((t) => (t.length > 4 && t.endsWith("s") ? t.slice(0, -1) : t));
}

/** Score FAQ entries: whole-phrase matches dominate, token overlap breaks ties. */
function matchFaq(text: string): { entry: FaqEntry; score: number } | null {
  const qTokens = new Set(tokens(text));
  let best: { entry: FaqEntry; score: number } | null = null;
  for (const entry of faq) {
    let score = 0;
    for (const p of entry.patterns) {
      const phrase = normalize(p);
      if (text.includes(phrase)) score = Math.max(score, 3 + phrase.trim().split(" ").length * 2);
      else {
        const pt = tokens(phrase);
        const overlap = pt.filter((t) => qTokens.has(t)).length;
        if (pt.length > 1 && overlap === pt.length) score = Math.max(score, 2 + overlap);
        else if (overlap) score = Math.max(score, overlap);
      }
    }
    if (score && (!best || score > best.score)) best = { entry, score };
  }
  return best && best.score >= 3 ? best : null;
}

function retrieve(text: string) {
  const q = tokens(text).filter((t) => !GENERIC.has(t));
  if (!q.length) return null;
  let best: { doc: (typeof knowledge)[number]; score: number } | null = null;
  for (const doc of knowledge) {
    if (doc.id.startsWith("faq-")) continue;
    const hay = ` ${doc.title} ${doc.text} `.toLowerCase();
    const kw = doc.keywords.join(" ").toLowerCase();
    let score = 0;
    for (const t of q) {
      if (kw.includes(t)) score += 3;
      if (hay.includes(t)) score += 1;
    }
    if (!best || score > best.score) best = { doc, score };
  }
  return best && best.score >= 6 ? best : null;
}

function faqReply(entry: FaqEntry, mode: Mode | null, persona: ConversationState["persona"]): Reply {
  const flavour = mode === "engineer" || persona === "engineer" ? "engineer" : mode === "recruiter" || persona === "recruiter" ? "recruiter" : null;
  const text = (flavour && entry.answer[flavour]) || entry.answer.default;
  return {
    text,
    actions: entry.actions,
    followUps: entry.followUps,
    mood: (entry.mood as Mood) ?? (entry.actions?.some((a) => a.type === "navigate") ? "pointing" : "speaking"),
    sources: [`faq-${entry.id}`],
  };
}

const byId = (id: string) => faq.find((f) => f.id === id)!;

/** Short replies like "backend" or "tell me more" resolve against the last topic. */
function resolveFollowUp(text: string, state: ConversationState): string | null {
  const t = text.trim();
  const words = t.split(" ").length;
  if (words > 6) return null;
  const topic = state.topic;
  if (topic === "projects-choice") {
    if (/\b(backend|back end|data|server|full stack|full-stack|offline)\b/.test(t)) return "ekayu-arch";
    if (/\b(infra|infrastructure|devops|cloud|kubernetes|k8s|deploy)/.test(t)) return "eks-rollback";
    if (/\b(java|spring)\b/.test(t)) return "access-report";
    if (/\b(real ?time|socket|frontend|react)\b/.test(t)) return "live-polling";
  }
  if (topic === "experience-choice") {
    if (/\b(ozi|latest|recent|second|quick)\b/.test(t)) return "ozi";
    if (/\b(bajaj|healthcare|first|java)\b/.test(t)) return "bajaj";
  }
  // Only short, complete follow-ups count ("tell me more", "why?"), never "how does he use Redis".
  const deeper =
    words <= 4 &&
    /^(yes|yeah|yep|sure|ok|okay|please|go on|continue|more|tell me more|more please|deeper|go deeper|details|more details|explain|explain more|explain it|why|why so|how|how so|and|and then)( please)?$/.test(t);
  if (deeper && topic) {
    const next: Record<string, string> = {
      ekayu: state.lastFaq === "ekayu-arch" ? "ekayu-hlc" : "ekayu-arch",
      "eks-delivery-pipeline": state.lastFaq === "eks-rollback" ? "devops" : "eks-rollback",
      ozi: state.lastFaq === "wallet-redrive" ? "observability" : "wallet-redrive",
      bajaj: state.lastFaq === "bajaj" ? "redis" : "bajaj",
      profile: "specialty",
      backend: "backend-interesting",
      skills: "backend-interesting",
      philosophy: "testing",
      contact: "resume",
      education: "dsa",
      "access-report": "webflux",
    };
    return next[topic] ?? null;
  }
  if (/\b(architecture|how does it work|design)\b/.test(t)) {
    if (topic === "ekayu") return "ekayu-arch";
    if (topic === "eks-delivery-pipeline") return "eks-rollback";
  }
  return null;
}

function skillAnswer(text: string): Reply | null {
  for (const g of techGroups) {
    for (const item of g.items) {
      const names = [item.name, ...(item.aliases ?? [])].map((n) => n.toLowerCase());
      if (names.some((n) => n.length > 2 && has(text, n))) {
        return {
          text: `Yes: ${item.name} is in his ${g.label.toLowerCase()} toolkit. In his own words: "${item.note}". Want me to show you where it fits in his work?`,
          actions: [{ type: "navigate", target: "#stack", label: "See his stack" }],
          followUps: ["What makes his backend experience interesting?", "Show me his best project"],
          mood: "pointing",
          sources: [`skills-${g.id}`],
        };
      }
    }
  }
  return null;
}

function gapAnswer(text: string): Reply | null {
  for (const term of gapTerms) {
    const t = term.toLowerCase();
    if (t === "go") {
      if (!/\b(golang|go lang|in go|go language|go developer)\b/.test(text)) continue;
    } else if (!has(text, t)) continue;
    return {
      text: `I don't have any verified work of his with ${term}, so I won't claim it. His stack centres on Java/Spring Boot, Node.js/TypeScript, PostgreSQL, Redis, Kafka and AWS/Kubernetes. If ${term} matters for your role, Naitik can tell you where he stands.`,
      actions: [{ type: "link", href: "mailto:naitik.jasani.work@gmail.com", label: "Ask Naitik" }],
      followUps: ["Explain his backend stack", "Show his DevOps skills"],
      mood: "speaking",
    };
  }
  return null;
}

const ABOUT_HIM =
  /\b(naitik|he|his|him|project|work|experience|skill|stack|resume|résumé|cv|intern|job|role|hire|built|build|code|engineer|backend|devops|java|spring|node|typescript|aws|kafka|redis|sql|postgres|kubernetes|docker|team|company|college|degree)\b/;

export function tourStep(step: number): Reply {
  const stops = guide.tour;
  const s = stops[Math.min(step, stops.length - 1)];
  const last = step >= stops.length - 1;
  return {
    text: s.text,
    actions: [{ type: "navigate", target: s.target, label: s.label }],
    followUps: last ? ["Show me his best project", "Can I see his résumé?"] : ["Next stop", "End the tour"],
    mood: "pointing",
  };
}

export function modeIntro(mode: Mode): Reply {
  if (mode === "tour") return tourStep(0);
  const m = guide.modes[mode];
  return { text: m.intro, followUps: m.chips, mood: "happy" };
}

export function surprise(state: ConversationState): { reply: Reply; state: ConversationState } {
  const i = ((state.surpriseIndex ?? Math.floor(Math.random() * facts.length)) + 1) % facts.length;
  const f = facts[i];
  const actions: AssistantAction[] = [];
  if (f.target) actions.push({ type: "navigate", target: f.target, label: f.label ?? "Show me" });
  else if (f.href) actions.push({ type: "link", href: f.href, label: "See the source" });
  return {
    reply: { text: f.text, actions, followUps: ["Surprise me again", "Show me his best project"], mood: "excited" },
    state: { ...state, surpriseIndex: i },
  };
}

export function sectionChips(section: SectionId | null, mode: Mode | null): string[] {
  if (mode && mode !== "tour") return guide.modes[mode].chips;
  return guide.sections[section ?? "top"].chips;
}

export function answer({ message, state, mode, section }: Input): EngineResult {
  const text = normalize(message);
  const lines = personality.lines;
  let next: ConversationState = { ...state };

  if (!text.trim()) return { reply: { text: pick(lines.hello), followUps: sectionChips(section, mode) }, state, kind: "command" };

  // Easter eggs first: they're exact phrases and should always win.
  for (const egg of personality.easterEggs) {
    if (egg.patterns.some((p) => text.includes(normalize(p)))) {
      return { reply: { text: egg.reply, mood: egg.mood as Mood, followUps: sectionChips(section, mode) }, state, kind: "command" };
    }
  }

  const words = text.trim().split(" ");
  if (words.length <= 4 && /^(hi|hii+|hello|hey|heyy+|yo|hola|namaste|good (morning|afternoon|evening))\b/.test(text.trim())) {
    return { reply: { text: pick(lines.hello), followUps: sectionChips(section, mode), mood: "happy" }, state, kind: "command" };
  }
  if (/\b(thanks|thank you|thx|ty|cheers|appreciate)\b/.test(text) && words.length <= 8) {
    return { reply: { text: pick(lines.thanks), followUps: sectionChips(section, mode), mood: "happy" }, state, kind: "command" };
  }
  if (/^(bye|goodbye|see you|see ya|cya|later)\b/.test(text.trim())) {
    return { reply: { text: pick(lines.bye), mood: "happy" }, state, kind: "command" };
  }

  // Visitors who say who they are get a tailored next step.
  if (/\b(i'?m|i am|we are|we're)\b.*\b(recruiter|hiring manager|talent|hr|hiring for)\b/.test(text)) {
    next = { ...next, persona: "recruiter" };
    const r = modeIntro("recruiter");
    return { reply: { ...r, text: `Great, recruiter mode it is. ${guide.modes.recruiter.intro}` }, state: next, kind: "command" };
  }
  if (/\b(i'?m|i am)\b.*\b(engineer|developer|dev|sde|programmer|architect|interviewer)\b/.test(text)) {
    next = { ...next, persona: "engineer" };
    return { reply: { ...modeIntro("engineer"), text: `Excellent, a fellow builder. ${guide.modes.engineer.intro}` }, state: next, kind: "command" };
  }
  if (/\b(i'?m|i am)\b.*\b(student|learning|fresher)\b/.test(text)) {
    next = { ...next, persona: "student" };
    return {
      reply: {
        text: "Welcome! A good place to start is how he went from college projects to production internships. The timeline tells that story, and Ekayu shows how far a solo project can go.",
        actions: [{ type: "navigate", target: "#timeline", label: "See the timeline" }],
        followUps: ["Tell me about his experience", "Show me his best project", "What's his approach to system design?"],
        mood: "happy",
      },
      state: next,
      kind: "command",
    };
  }

  // Tour controls.
  if (/\b(quick tour|the tour|give me the tour|start the tour|tour)\b/.test(text) && !/\bend\b/.test(text)) {
    return { reply: tourStep(0), state: { ...next, tourStep: 0, topic: "tour" }, kind: "command" };
  }
  if (next.tourStep !== undefined && /\b(next|next stop|continue|go on)\b/.test(text)) {
    const step = next.tourStep + 1;
    if (step >= guide.tour.length) {
      return { reply: { text: "That was the last stop. Ask me anything, or try 'surprise me'.", followUps: sectionChips(section, mode) }, state: { ...next, tourStep: undefined }, kind: "command" };
    }
    return { reply: tourStep(step), state: { ...next, tourStep: step }, kind: "command" };
  }
  if (/\b(end|stop|exit|quit) (the )?tour\b/.test(text)) {
    return { reply: { text: "Tour ended. I'm still here if you have questions.", followUps: sectionChips(section, mode), mood: "happy" }, state: { ...next, tourStep: undefined }, kind: "command" };
  }

  if (/\b(surprise|fun fact|random fact|something interesting|did you know)\b/.test(text)) {
    const s = surprise(next);
    return { reply: s.reply, state: s.state, kind: "command" };
  }

  if (/\b(salary|ctc|compensation|package|lpa|expected pay|age|how old|married|girlfriend|religion|caste|address|phone number|whatsapp)\b/.test(text)) {
    return {
      reply: { text: lines.private, actions: [{ type: "link", href: "mailto:naitik.jasani.work@gmail.com", label: "Email Naitik" }], mood: "speaking" },
      state: next,
      kind: "command",
    };
  }

  // Follow-ups that depend on the previous turn.
  const follow = resolveFollowUp(text, next);
  if (follow) {
    const entry = byId(follow);
    return { reply: faqReply(entry, mode, next.persona), state: { ...next, topic: entry.topic ?? next.topic, lastFaq: entry.id }, kind: "faq" };
  }

  const gap = gapAnswer(text);
  if (gap) return { reply: gap, state: next, kind: "faq" };

  const hit = matchFaq(text);
  if (hit) {
    const entry = hit.entry;
    // Direct link requests are instant commands; everything else may go to the model.
    const command = ["resume", "contact", "github", "linkedin", "dsa"].includes(entry.id);
    return {
      reply: faqReply(entry, mode, next.persona),
      state: { ...next, topic: entry.topic ?? next.topic, lastFaq: entry.id },
      kind: command ? "command" : "faq",
    };
  }

  const skill = skillAnswer(text);
  if (skill) return { reply: skill, state: { ...next, topic: "skills" }, kind: "faq" };

  const found = retrieve(text);
  if (found) {
    const doc = found.doc;
    const sentences = doc.text.match(/[^.!?]+[.!?]+/g) ?? [doc.text];
    const actions: AssistantAction[] = [];
    if (doc.target && doc.target !== "#top") actions.push({ type: "navigate", target: doc.target, label: "Show me" });
    if (doc.href?.startsWith("https://github.com")) actions.push({ type: "link", href: doc.href, label: "View on GitHub" });
    return {
      reply: {
        text: `From my notes on ${doc.title.replace(/^Skills: /, "his ").replace(/^Curated answer: /, "")}: ${sentences.slice(0, 3).join(" ").trim()}`,
        actions,
        followUps: sectionChips(section, mode).slice(0, 3),
        mood: actions.length ? "pointing" : "speaking",
        sources: [doc.id],
      },
      state: { ...next, topic: doc.id },
      kind: "retrieval",
    };
  }

  const offTopic = !ABOUT_HIM.test(text);
  return {
    reply: {
      text: offTopic ? pick(lines.offTopic) : pick(lines.unknown),
      actions: offTopic ? undefined : [{ type: "link", href: "mailto:naitik.jasani.work@gmail.com", label: "Ask Naitik" }],
      followUps: sectionChips(section, mode).slice(0, 3),
      mood: "speaking",
    },
    state: next,
    kind: "none",
  };
}

/** Map a grounded source id back to a conversational topic for follow-ups. */
export function topicFromSources(sources: string[] | undefined): string | undefined {
  const first = sources?.[0];
  if (!first) return undefined;
  if (first.startsWith("faq-")) return faq.find((f) => `faq-${f.id}` === first)?.topic;
  if (first === "exp-ozi") return "ozi";
  if (first === "exp-bajaj-finserv-health") return "bajaj";
  return first;
}
