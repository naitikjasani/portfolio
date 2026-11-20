"use client";

import { useRef } from "react";
import { ArrowUp, ArrowUpRight, Check, Copy, Download } from "lucide-react";
import Link from "next/link";

import { site } from "@/lib/site";
import { useCopyEmail } from "@/hooks/use-copy-email";
import { useScrollTo } from "@/components/motion/smooth-scroll";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/components/motion/gsap";

const links = [
  { label: "GitHub", href: site.socials.github },
  { label: "LinkedIn", href: site.socials.linkedin },
  { label: "LeetCode", href: site.profiles.leetcode },
  { label: "Codeforces", href: site.profiles.codeforces },
];

/** The closing statement, every way to reach me, and the footer. */
export function Contact() {
  const root = useRef<HTMLElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { copied, copy } = useCopyEmail();
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      if (prefersReducedMotion() || !heading.current) return;
      heading.current.setAttribute("aria-label", heading.current.textContent ?? "");
      const split = new SplitText(heading.current, { type: "words", mask: "words" });
      split.words.forEach((w) => w.setAttribute("aria-hidden", "true"));
      gsap.from(split.words, {
        yPercent: 105,
        duration: 1.1,
        ease: "expo.out",
        stagger: 0.07,
        scrollTrigger: { trigger: heading.current, start: "top 80%", once: true },
      });
      return () => split.revert();
    },
    { scope: root },
  );

  return (
    <section id="contact" ref={root} className="theme-navy relative scroll-mt-16">
      <div className="bleed pb-10 pt-[clamp(3rem,7vw,7rem)]">
        <h2 ref={heading} className="display text-[clamp(4rem,13.5vw,15rem)]">
          Let&apos;s build something meaningful.
        </h2>

        <div className="mt-[clamp(3rem,6vw,5rem)] grid gap-10 border-t border-cream/20 pt-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <p className="text-lg text-cream/80">
              {site.availability}: full-stack, backend, frontend or DevOps. {site.joining}, based in{" "}
              {site.location} and {site.relocation.toLowerCase()}.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={site.socials.email}
                className="display-wide text-[clamp(1.3rem,2.4vw,2.6rem)] [overflow-wrap:anywhere] underline decoration-coral decoration-[3px] underline-offset-[0.2em] transition-colors hover:text-coral"
              >
                {site.email}
              </a>
              <button
                type="button"
                onClick={copy}
                className="inline-flex items-center gap-2 rounded-full border border-cream/35 px-4 py-2 text-sm font-semibold transition-colors hover:border-coral hover:text-coral"
              >
                {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
                {copied ? "Copied" : "Copy email"}
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-8">
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3 text-lg">
              {links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 transition-colors hover:text-coral"
                  >
                    {l.label}
                    <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3">
              <a
                href={site.resumePdf}
                download
                className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3.5 font-semibold text-navy transition-colors hover:bg-cream"
              >
                <Download className="size-4" />
                Download résumé
              </a>
              <a
                href={site.resumeHref}
                className="inline-flex items-center gap-2 rounded-full border border-cream/40 px-6 py-3.5 font-semibold transition-colors hover:bg-cream hover:text-navy"
              >
                View résumé
              </a>
            </div>
          </div>
        </div>
      </div>

      <footer className="bleed flex flex-col gap-4 border-t border-cream/15 py-6 text-sm text-cream/65 sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {new Date().getFullYear()} {site.name}. Built with Next.js, GSAP and Lenis.
        </p>
        <div className="flex items-center gap-6">
          <Link href="/writing" className="hover:text-cream">
            Writing
          </Link>
          <a href={site.profiles.codolio} target="_blank" rel="noopener noreferrer" className="hover:text-cream">
            Codolio
          </a>
          <button
            type="button"
            onClick={() => scrollTo("#top")}
            className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 font-semibold text-navy transition-colors hover:bg-coral"
          >
            <ArrowUp className="size-4" />
            Back to top
          </button>
        </div>
      </footer>
    </section>
  );
}
