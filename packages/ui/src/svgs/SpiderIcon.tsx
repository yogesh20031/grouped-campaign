"use client";

import type { TargetAndTransition } from "motion/react";
import type { SVGProps } from "react";
import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

const SPIDER_LEGS = [
  "M9 10L5 6.5L2.5 3",
  "M9 11.5L4 10L1 7",
  "M9 13L4 14.5L2 19",
  "M9 14.5L6 18L5.5 22.5",
  "M15 10L19 6.5L21.5 3",
  "M15 11.5L20 10L23 7",
  "M15 13L20 14.5L22 19",
  "M15 14.5L18 18L18.5 22.5",
];

const EYES_PULSE: TargetAndTransition = {
  opacity: [0.45, 1, 0.45],
  transition: { duration: 2.4, ease: "easeInOut", repeat: Infinity },
};

const EYES_STILL: TargetAndTransition = { opacity: 1 };

type SpiderIconProps = SVGProps<SVGSVGElement> & {
  pulseEyes?: boolean;
};

export function SpiderIcon({ pulseEyes = false, ...props }: SpiderIconProps) {
  const id = useId();
  const reduceMotion = useReducedMotion();

  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      strokeWidth={1}
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <defs>
        <radialGradient id={`${id}-body`} cx="36%" cy="28%" r="72%">
          <stop offset="0" className="[stop-color:var(--color-zinc-300)]" />
          <stop offset="0.35" className="[stop-color:var(--color-zinc-600)]" />
          <stop offset="0.8" className="[stop-color:var(--color-zinc-900)]" />
          <stop offset="1" className="[stop-color:var(--color-zinc-950)]" />
        </radialGradient>
        <radialGradient id={`${id}-spec`}>
          <stop offset="0" stopOpacity={0.85} className="[stop-color:white]" />
          <stop
            offset="0.6"
            stopOpacity={0.25}
            className="[stop-color:white]"
          />
          <stop offset="1" stopOpacity={0} className="[stop-color:white]" />
        </radialGradient>
        <radialGradient
          id={`${id}-legs`}
          gradientUnits="userSpaceOnUse"
          cx="12"
          cy="12"
          r="12"
        >
          <stop offset="0" className="[stop-color:var(--color-zinc-400)]" />
          <stop offset="0.45" className="[stop-color:var(--color-zinc-700)]" />
          <stop offset="1" className="[stop-color:var(--color-zinc-950)]" />
        </radialGradient>
      </defs>

      <g className="dark:hidden">
        <g fill="none" stroke={`url(#${id}-legs)`} strokeWidth={1.15}>
          {SPIDER_LEGS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <g fill={`url(#${id}-body)`}>
          <circle cx="12" cy="8" r="2.4" />
          <ellipse cx="12" cy="14" rx="3.6" ry="4.6" />
        </g>
        <ellipse
          cx="10.7"
          cy="11.6"
          rx="1.5"
          ry="2.2"
          fill={`url(#${id}-spec)`}
          transform="rotate(-20 10.7 11.6)"
        />
      </g>

      <g className="fill-foreground stroke-foreground hidden dark:block">
        <g className="fill-none">
          {SPIDER_LEGS.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        <circle cx="12" cy="8" r="2.4" className="stroke-none" />
        <ellipse cx="12" cy="14" rx="3.6" ry="4.6" className="stroke-none" />
      </g>

      <motion.g
        animate={pulseEyes && !reduceMotion ? EYES_PULSE : EYES_STILL}
        className="fill-orange-400 stroke-none"
      >
        <circle cx="11" cy="7.6" r="0.65" />
        <circle cx="13" cy="7.6" r="0.65" />
      </motion.g>
    </svg>
  );
}
