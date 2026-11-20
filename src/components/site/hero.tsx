"use client";

import { useRef } from "react";
import { ArrowDown, FileText, Mail } from "lucide-react";

import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { snapshot } from "@/lib/data";
import { LowPoly, WaveEdge } from "@/components/decor/shapes";
import { gsap, SplitText, useGSAP, prefersReducedMotion } from "@/components/motion/gsap";

const roleEvidence: Record<(typeof site.roles)[number], string> = {
  "Full-stack": "#project-ekayu",
  Backend: "#timeline",
  Frontend: "#stack",
  DevOps: "#project-eks-delivery-pipeline",
};

const snapshotLabel = { Recent: "Recent", Before: "Before", Building: "Building", Education: "Studied" } as const;

/** Scale the headline so its widest rendered line spans the container exactly. */
function fitToWidth(el: HTMLElement) {
  const parent = el.parentElement!;
  el.style.fontSize = "100px";
  el.style.width = "max-content";
  const natural = el.getBoundingClientRect().width;
  el.style.width = "";
  el.style.fontSize = `${Math.floor((parent.clientWidth / natural) * 100 * 0.99)}px`;
}

export function Hero() {
  const root = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      const el = name.current!;
      fitToWidth(el);
      const onResize = () => fitToWidth(el);
      window.addEventListener("resize", onResize);

      // Slow parallax on the low-poly field — tied to scroll, so it only moves when you do.
      gsap.to("[data-parallax]", {
        yPercent: 18,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
      });

      if (prefersReducedMotion()) return () => window.removeEventListener("resize", onResize);

      el.setAttribute("aria-label", site.name);
      const split = new SplitText(el.querySelectorAll("[data-line]"), { type: "chars", mask: "chars" });
      split.chars.forEach((c) => c.setAttribute("aria-hidden", "true"));
      gsap
        .timeline({ defaults: { ease: "expo.out" } })
        .from(split.chars, { yPercent: 110, duration: 1.1, stagger: 0.035 })
        .from("[data-rise]", { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.35);

      return () => {
        window.removeEventListener("resize", onResize);
        split.revert();
      };
    },
    { scope: root },
  );

  return (
    <section
      id="top"
      ref={root}
      className="theme-navy relative flex min-h-[100svh] flex-col overflow-hidden pt-16"
    >
      <div data-parallax className="absolute inset-0">
        <LowPoly className="h-full w-full text-cream opacity-50" />
      </div>

      <div className="bleed relative flex flex-1 flex-col justify-end pb-[clamp(5rem,12vw,11rem)] pt-10">
        <p data-rise className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-cream/80">
          <span className="inline-flex items-center gap-2 font-semibold text-coral">
            <span className="size-2 rounded-full bg-coral" aria-hidden />
            {site.availability}
          </span>
          <span>{site.joining}</span>
        </p>

        <div className="mt-6">
          <h1 ref={name} className="display whitespace-nowrap text-cream" style={{ fontSize: "15vw" }}>
            <span data-line className="block lg:inline">
              Naitik
            </span>
            <span className="hidden lg:inline"> </span>
            <span data-line className="block lg:inline">
              Jasani
            </span>
          </h1>
        </div>

        <div className="mt-8 grid gap-8 border-t border-cream/20 pt-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-16">
          <div data-rise>
            <p className="display-wide max-w-[34ch] text-balance text-[clamp(1.5rem,2.6vw,2.6rem)] leading-[1.1]">
              Software engineer across backend and DevOps. Most recently an SDE intern at OZi, building
              order, returns and wallet systems; before that, Spring Boot on AWS EKS at Bajaj Finserv Health.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2" aria-label="Roles I'm open to, with evidence">
              {site.roles.map((role) => (
                <li key={role}>
                  <a
                    href={roleEvidence[role]}
                    className="inline-block rounded-full border border-cream/30 px-4 py-1.5 text-sm transition-colors hover:border-coral hover:text-coral"
                  >
                    {role}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div data-rise className="flex flex-col justify-between gap-6">
            <p className="max-w-[46ch] text-pretty text-lg leading-relaxed text-cream/80">
              Node.js, TypeScript and AWS SQS today; Java and Spring Boot microservices in healthcare
              before that. B.Tech CSE from LNMIIT, 2026.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3.5 text-base font-semibold text-navy transition-colors hover:bg-cream"
              >
                <ArrowDown className="size-4" />
                Explore my work
              </a>
              <a
                href={site.resumeHref}
                className="inline-flex items-center gap-2 rounded-full border border-cream/40 px-6 py-3.5 text-base font-semibold transition-colors hover:border-cream hover:bg-cream hover:text-navy"
              >
                <FileText className="size-4" />
                View résumé
              </a>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-3 py-3.5 text-base font-semibold text-cream/85 underline-offset-4 hover:text-coral hover:underline"
              >
                <Mail className="size-4" />
                Contact
              </a>
            </div>
          </div>
        </div>

        <dl data-rise className="mt-12 grid grid-cols-2 border-t border-cream/20 lg:grid-cols-4">
          {snapshot.map((s, i) => (
            <div
              key={s.tag}
              className={cn(
                "border-cream/20 py-5 pr-4",
                i % 2 === 1 && "border-l pl-4",
                i >= 2 && "border-t lg:border-t-0",
                i > 0 && "lg:border-l lg:pl-6",
              )}
            >
              <dt className="text-sm text-cream/60">{snapshotLabel[s.tag]}</dt>
              <dd className="mt-1 text-lg font-semibold">{s.title}</dd>
              <dd className="text-sm text-cream/70">{s.role}</dd>
              <dd className="mt-2 hidden max-w-[30ch] text-sm leading-snug text-cream/85 sm:block">{s.highlight}</dd>
            </div>
          ))}
        </dl>
      </div>

      <WaveEdge accent className="absolute inset-x-0 bottom-[-1px] text-cream" />
    </section>
  );
}
