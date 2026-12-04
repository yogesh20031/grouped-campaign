"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useInView, useMotionValue, useReducedMotion } from "motion/react";

import type { SocialPostContent, SocialPostSlide } from "./types";
import { cn } from "../../lib/utils";
import { SocialPhoneFrame } from "./SocialPhoneFrame";
import { isVerticalSocialLayout, SocialPostChrome } from "./SocialPostChrome";
import { SocialPostMedia } from "./SocialPostMedia";
import { SocialPostScreen } from "./SocialPostScreen";

const SLIDE_MS = 3500;

export interface SocialPostPhoneProps extends SocialPostContent {
  /** The post's media; several make a carousel. */
  slides?: SocialPostSlide[];
  /** Replaces the media entirely (it fills the app's media slot). */
  media?: ReactNode;
  /**
   * Size the phone by one side, e.g. `w-[220px]` or `h-[min(46vh,420px)]`;
   * the other follows its 1:2 frame.
   */
  className?: string;
}

/**
 * To keep media mounted while the chrome changes, compose `SocialPhoneFrame`,
 * `SocialPostScreen` and `SocialPostChrome` yourself.
 */
export function SocialPostPhone({
  slides = [],
  media,
  className,
  ...content
}: SocialPostPhoneProps) {
  const reduceMotion = useReducedMotion();
  const progress = useMotionValue(0);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [slide, setSlide] = useState(0);
  const count = slides.length;
  const current = slides[Math.min(slide, Math.max(count - 1, 0))];
  const vertical = isVerticalSocialLayout(content.layout);
  const next = () => {
    if (count > 1) setSlide((at) => (at + 1) % count);
  };

  useEffect(() => {
    if (count < 2 || !inView || reduceMotion) return;
    const id = setInterval(() => setSlide((at) => (at + 1) % count), SLIDE_MS);
    return () => clearInterval(id);
  }, [count, inView, reduceMotion, slide]);

  return (
    <div ref={ref} className={cn("relative aspect-[1/2] shrink-0", className)}>
      <SocialPhoneFrame
        className="size-full"
        screenClassName={vertical ? "bg-black" : "bg-white"}
      >
        <SocialPostScreen>
          <SocialPostChrome
            {...content}
            progress={progress}
            slide={slide}
            slides={count}
            media={
              media ?? (
                <SocialPostMedia
                  key={count > 1 ? slide : undefined}
                  posterUrl={current?.posterUrl}
                  videoUrl={current?.videoUrl}
                  progress={progress}
                  tone={vertical ? "dark" : "light"}
                  onTap={count > 1 ? next : undefined}
                  tapLabel={
                    count > 1
                      ? `Next of ${count}, showing ${slide + 1}`
                      : undefined
                  }
                />
              )
            }
          />
        </SocialPostScreen>
      </SocialPhoneFrame>
    </div>
  );
}
