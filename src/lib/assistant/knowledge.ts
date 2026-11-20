/**
 * Pip's knowledge base.
 *
 * Two sources, merged here so nothing is written twice:
 *  - src/lib/data.ts and src/lib/site.ts: experience, projects, skills,
 *    education and links. The same data the portfolio renders.
 *  - src/data/assistant/*.json: assistant-only material (curated answers,
 *    verified facts, engineering habits, section guide, personality).
 *
 * Every entry becomes a KnowledgeDoc with a stable id. The local engine
 * retrieves over these docs, and the server sends them to the model as the
 * only facts it may use; the ids the model cites become navigation buttons.
 */

import { education, experiences, knownGapTerms, leadership, projects, techGroups, timeline } from "@/lib/data";
import { site } from "@/lib/site";
import type { AssistantAction } from "@/lib/assistant/types";
import faqData from "@/data/assistant/faq.json";
import factsData from "@/data/assistant/facts.json";
import guideData from "@/data/assistant/guide.json";
import personalityData from "@/data/assistant/personality.json";
import philosophyData from "@/data/assistant/philosophy.json";

export type FaqEntry = {
  id: string;
  patterns: string[];
  answer: { default: string; recruiter?: string; engineer?: string };
  topic?: string;
  mood?: string;
  actions?: AssistantAction[];
  followUps?: string[];
};

export type Fact = { text: string; href?: string; target?: string; label?: string };

export const faq = faqData as FaqEntry[];
export const facts = factsData as Fact[];
export const guide = guideData;
export const personality = personalityData;
export const philosophy = philosophyData;
export const gapTerms = knownGapTerms;

export type KnowledgeDoc = {
  id: string;
  title: string;
  text: string;
  keywords: string[];
  /** Section or panel on the page this entry lives in. */
  target?: string;
  /** External page for this entry (repository, profile). */
  href?: string;
  /** Opens a case study dialog in Selected Work. */
  caseStudy?: string;
};

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

function buildDocs(): KnowledgeDoc[] {
  const docs: KnowledgeDoc[] = [];

  docs.push({
    id: "profile",
    title: `${site.name}: profile`,
    text: clean(
      `${site.name} is a software engineer working across backend and DevOps. ${site.availability}; ${site.joining.toLowerCase()}. Based in ${site.location}, ${site.relocation.toLowerCase()}. Roles he is open to: SDE-1, Backend Engineer, DevOps or Platform Engineer. Summary: ${
        experiences.map((e) => `${e.role} at ${e.company} (${e.period}, ${e.region})`).join("; ")
      }.`,
    ),
    keywords: ["naitik", "profile", "about", "who", "summary", "available", "open", "roles", "relocation"],
    target: "#top",
  });

  docs.push({
    id: "education",
    title: "Education",
    text: clean(
      `${education.degree}, ${education.school}, ${education.period}, ${education.grade}. 1000+ problems solved on LeetCode and Codeforces. Leadership: ${leadership
        .map((l) => `${l.role}, ${l.org}`)
        .join("; ")}.`,
    ),
    keywords: ["education", "lnmiit", "degree", "cgpa", "college", "dsa", "leetcode", "codeforces"],
    target: "#timeline",
  });

  for (const e of experiences) {
    docs.push({
      id: e.slug.replace("svc-", "exp-"),
      title: `${e.role} at ${e.company} (${e.period})`,
      text: clean(
        `${e.company}, ${e.region}. ${e.role}, ${e.period}. ${e.summary} ${e.achievements
          .map((a) => `${a.label}: ${a.detail}`)
          .join(" ")} Stack: ${e.stack.join(", ")}.`,
      ),
      keywords: [e.company.toLowerCase(), e.region.toLowerCase(), "internship", "experience", ...e.stack.map((s) => s.toLowerCase())],
      target: "#timeline",
      href: e.certificate,
    });
  }

  for (const p of projects) {
    const cs = p.caseStudy;
    const parts = [
      `${p.name} (${p.category}, ${p.year}${p.context ? `, ${p.context}` : ""}). ${p.tagline}`,
      `Problem: ${p.problem}`,
      p.role ? `His part: ${p.role}` : "",
      p.description,
      `Highlights: ${p.highlights.join("; ")}.`,
      p.stats ? `Numbers: ${p.stats.map((s) => `${s.value} ${s.label}`).join(", ")}.` : "",
      cs ? `Overview: ${cs.overview}` : "",
      cs ? `${cs.flowTitle}: ${cs.flow.map((f, i) => `(${i + 1}) ${f.label}: ${f.detail}`).join(" ")}` : "",
      cs ? `Engineering highlights: ${cs.highlights.map((h) => `${h.title}: ${h.body}`).join(" ")}` : "",
      cs ? `Key decisions: ${cs.decisions.map((d) => `${d.title}: ${d.body}`).join(" ")}` : "",
      cs ? `Challenges: ${cs.challenges.map((c) => `${c.title}: ${c.body}`).join(" ")}` : "",
      cs ? `Contribution: ${cs.contribution}` : "",
      cs?.verification ? `Verification: ${cs.verification}` : "",
      `Stack: ${p.stack.join(", ")}.`,
      p.repo ? `Source: ${p.repo}` : "",
    ];
    docs.push({
      id: p.slug,
      title: p.name,
      text: clean(parts.filter(Boolean).join(" ")),
      keywords: [p.name.toLowerCase(), p.slug, p.category.toLowerCase(), ...p.stack.map((s) => s.toLowerCase())],
      target: cs ? `#project-${p.slug}` : undefined,
      href: p.repo,
      caseStudy: cs ? p.slug : undefined,
    });
  }

  for (const g of techGroups) {
    docs.push({
      id: `skills-${g.id}`,
      title: `Skills: ${g.label}`,
      text: clean(`${g.label}: ${g.items.map((i) => `${i.name} (${i.note})`).join("; ")}.`),
      keywords: [g.label.toLowerCase(), "skills", "stack", ...g.items.flatMap((i) => [i.name.toLowerCase(), ...(i.aliases ?? [])])],
      target: "#stack",
    });
  }

  docs.push({
    id: "timeline",
    title: "Timeline",
    text: clean(timeline.map((t) => `${t.date}: ${t.title}, ${t.org}. ${t.body}`).join(" ")),
    keywords: ["timeline", "history", "career", "when", "dates"],
    target: "#timeline",
  });

  docs.push({
    id: "philosophy",
    title: "How he approaches engineering",
    text: clean(
      `${philosophy.summary} ${philosophy.habits.map((h) => `${h.title}: ${h.detail} Evidence: ${h.evidence}`).join(" ")}`,
    ),
    keywords: ["approach", "philosophy", "system design", "principles", "mindset", "failure", "testing"],
    target: "#principles",
  });

  docs.push({
    id: "contact",
    title: "Contact and links",
    text: clean(
      `Email: ${site.email}. LinkedIn: ${site.socials.linkedin}. GitHub: ${site.socials.github}. Portfolio: ${site.url}. Résumé: ${site.url}${site.resumeHref} (PDF: ${site.url}${site.resumePdf}). LeetCode: ${site.profiles.leetcode}. Codeforces: ${site.profiles.codeforces}.`,
    ),
    keywords: ["contact", "email", "linkedin", "github", "resume", "cv", "reach"],
    target: "#contact",
  });

  for (const f of faq) {
    docs.push({
      id: `faq-${f.id}`,
      title: `Curated answer: ${f.patterns[0]}`,
      text: clean([f.answer.default, f.answer.engineer ? `In depth: ${f.answer.engineer}` : ""].join(" ")),
      keywords: f.patterns,
    });
  }

  return docs;
}

export const knowledge: KnowledgeDoc[] = buildDocs();
const byId = new Map(knowledge.map((d) => [d.id, d]));

export const getDoc = (id: string) => byId.get(id);

/** Turn the ids an answer was grounded in into at most three useful buttons. */
export function actionsForSources(ids: string[]): AssistantAction[] {
  const actions: AssistantAction[] = [];
  const seen = new Set<string>();
  const push = (a: AssistantAction, key: string) => {
    if (seen.has(key) || actions.length >= 3) return;
    seen.add(key);
    actions.push(a);
  };
  for (const id of ids) {
    const doc = byId.get(id);
    if (!doc) continue;
    if (doc.target && doc.target !== "#top") {
      push({ type: "navigate", target: doc.target, label: navLabel(doc) }, doc.target);
    }
    if (doc.caseStudy) push({ type: "case-study", slug: doc.caseStudy, label: "Open the case study" }, `cs-${doc.caseStudy}`);
    if (doc.href && doc.href.startsWith("https://github.com")) push({ type: "link", href: doc.href, label: "View on GitHub" }, doc.href);
  }
  return actions;
}

function navLabel(doc: KnowledgeDoc): string {
  if (doc.target?.startsWith("#project-")) return `See ${doc.title}`;
  const section = doc.target?.slice(1) as keyof typeof guide.sections | undefined;
  const label = section && guide.sections[section]?.label;
  return label ? `Go to ${label.toLowerCase()}` : `Go to ${doc.title}`;
}

/** The whole knowledge base as plain text, for the model's system prompt. */
export function knowledgeAsText(): string {
  return knowledge.map((d) => `### [${d.id}] ${d.title}\n${d.text}`).join("\n\n");
}
