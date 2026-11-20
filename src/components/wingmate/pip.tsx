"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import type { Mood } from "@/lib/assistant/types";

/**
 * Pip: the coral packet from the architecture strips, given a body.
 * A navy squircle with a cream rim (so it reads on navy and cream sections
 * alike), cream eyes, coral cheeks and a coral "packet" antenna.
 *
 * Expressions are pure SVG swaps plus CSS keyframes (see globals.css, .pip-*),
 * so the character costs no animation library and freezes under reduced motion.
 */
export function Pip({
  mood = "idle",
  look = { x: 0, y: 0 },
  className,
  title,
}: {
  mood?: Mood;
  /** Where the eyes point, each axis in -1..1 (cursor tracking). */
  look?: { x: number; y: number };
  className?: string;
  title?: string;
}) {
  const [blink, setBlink] = useState(false);

  // Blink at irregular intervals, like something alive.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let open: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        setBlink(true);
        open = setTimeout(() => setBlink(false), 140);
        schedule();
      }, 2600 + Math.random() * 3200);
    };
    schedule();
    return () => {
      clearTimeout(timer);
      clearTimeout(open);
    };
  }, []);

  const thinking = mood === "thinking";
  const gaze = thinking ? { x: -2.2, y: -3 } : { x: look.x * 2.6, y: look.y * 2.2 };
  const closed = blink && mood !== "excited" && mood !== "dizzy";

  return (
    <svg
      viewBox="0 0 72 72"
      className={cn("pip overflow-visible", `pip--${mood}`, className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <ellipse className="pip-shadow" cx="36" cy="67" rx="15" ry="2.6" fill="#10253E" opacity="0.2" />
      <g className="pip-body">
        {/* Antenna: the coral packet */}
        <line x1="36" y1="16" x2="36" y2="8.5" stroke="#F5EEDD" strokeWidth="2.4" strokeLinecap="round" />
        <circle className="pip-orb" cx="36" cy="7" r="4.2" fill="#FF6B61" />

        {/* Body */}
        <rect x="10.5" y="15" width="51" height="44" rx="17" fill="#10253E" stroke="#F5EEDD" strokeWidth="2.6" />

        {/* Cheeks */}
        <circle cx="20" cy="45.5" r="2.4" fill="#FF6B61" opacity="0.9" />
        <circle cx="52" cy="45.5" r="2.4" fill="#FF6B61" opacity="0.9" />

        {/* Eyes */}
        <g className="pip-eyes" style={{ transform: `translate(${gaze.x}px, ${gaze.y}px)` }}>
          {mood === "dizzy" ? (
            <g stroke="#F5EEDD" strokeWidth="2.6" strokeLinecap="round">
              <path d="M24 31 l7 7 M31 31 l-7 7" />
              <path d="M41 31 l7 7 M48 31 l-7 7" />
            </g>
          ) : mood === "happy" ? (
            <g stroke="#F5EEDD" strokeWidth="3" strokeLinecap="round" fill="none">
              <path d="M23.5 37 Q27.5 31.5 31.5 37" />
              <path d="M40.5 37 Q44.5 31.5 48.5 37" />
            </g>
          ) : closed ? (
            <g stroke="#F5EEDD" strokeWidth="3" strokeLinecap="round">
              <path d="M24 36 h7.5" />
              <path d="M40.5 36 h7.5" />
            </g>
          ) : (
            <g fill="#F5EEDD">
              <rect x="24" y={mood === "excited" ? 28.5 : 30} width="7.5" height={mood === "excited" ? 12 : 10} rx="3.75" />
              <rect x="40.5" y={mood === "excited" ? 28.5 : 30} width="7.5" height={mood === "excited" ? 12 : 10} rx="3.75" />
              <circle cx="29.4" cy="32.6" r="1.3" fill="#10253E" />
              <circle cx="45.9" cy="32.6" r="1.3" fill="#10253E" />
            </g>
          )}
        </g>

        {/* Mouth */}
        {mood === "speaking" ? (
          <ellipse className="pip-mouth-talk" cx="36" cy="49" rx="3.4" ry="2.4" fill="#F5EEDD" />
        ) : mood === "excited" || mood === "happy" ? (
          <path d="M30.5 46.5 Q36 53 41.5 46.5" stroke="#F5EEDD" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        ) : mood === "dizzy" ? (
          <path d="M31 50 q2.5 -2.5 5 0 t5 0" stroke="#F5EEDD" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        ) : (
          <path d="M32 48 Q36 51 40 48" stroke="#F5EEDD" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        )}
      </g>

      {/* Thinking: three packets bobbing above the head */}
      {thinking ? (
        <g className="pip-dots" fill="#FF6B61">
          <circle cx="54" cy="10" r="2.3" />
          <circle cx="61" cy="6" r="2" />
          <circle cx="67" cy="3" r="1.6" />
        </g>
      ) : null}

      {/* Excited: two sparkles */}
      {mood === "excited" ? (
        <g className="pip-sparkles" fill="#FF6B61">
          <path d="M6 18 l1.6 3.4 3.4 1.6 -3.4 1.6 -1.6 3.4 -1.6 -3.4 -3.4 -1.6 3.4 -1.6z" />
          <path d="M65 26 l1.2 2.6 2.6 1.2 -2.6 1.2 -1.2 2.6 -1.2 -2.6 -2.6 -1.2 2.6 -1.2z" />
        </g>
      ) : null}

      {/* Pointing: a small arrow toward the page */}
      {mood === "pointing" ? (
        <path
          className="pip-arrow"
          d="M3 20 L13 20 M3 20 L7.5 15.5 M3 20 L7.5 24.5"
          stroke="#FF6B61"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ) : null}
    </svg>
  );
}
