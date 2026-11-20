"use client";

/**
 * The one place GSAP plugins are registered. Every animated component imports
 * from here, so plugins are registered exactly once and tree-shaking stays sane.
 * All of these ship in the public `gsap` package under its no-charge license.
 */
import { gsap } from "gsap";
import { Draggable } from "gsap/Draggable";
import { Flip } from "gsap/Flip";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText, Flip, Draggable, InertiaPlugin, ScrambleTextPlugin);
}

/** Shared easing — one curve family keeps the motion feeling like one hand made it. */
export const EASE = "expo.out";

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Split text for animation without breaking screen readers: the element keeps
 * its full text as a label and the generated pieces are hidden from AT.
 */
export function splitForMotion(el: HTMLElement, type: "chars" | "words" | "lines" = "chars") {
  el.setAttribute("aria-label", el.textContent?.trim() ?? "");
  const split = new SplitText(el, { type: type === "chars" ? "words,chars" : type });
  const pieces = split[type] as HTMLElement[];
  pieces.forEach((p) => p.setAttribute("aria-hidden", "true"));
  if (type === "chars") (split.words as HTMLElement[]).forEach((w) => w.setAttribute("aria-hidden", "true"));
  return { split, pieces };
}

export { gsap, Draggable, Flip, InertiaPlugin, ScrollTrigger, SplitText, useGSAP };
