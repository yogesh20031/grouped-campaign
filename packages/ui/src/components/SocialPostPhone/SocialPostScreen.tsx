"use client";

import type { ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";

import { cn } from "../../lib/utils";
import { SOCIAL_PHONE_SCREEN } from "./SocialPhoneFrame";

/** The phone width the app screens are designed at, in px. */
export const SOCIAL_POST_DESIGN_WIDTH = 250;

export const SOCIAL_POST_CANVAS = {
  width: SOCIAL_POST_DESIGN_WIDTH * SOCIAL_PHONE_SCREEN.width,
  height: SOCIAL_POST_DESIGN_WIDTH * 2 * SOCIAL_PHONE_SCREEN.height,
} as const;

/** Hidden until the first measure, so it never paints at the wrong scale. */
export function SocialPostScreen({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState<number | null>(null);

  useLayoutEffect(() => {
    const screen = ref.current;
    if (!screen) return;
    // offsetWidth ignores the transforms a panel or drawer animates with.
    const measure = () =>
      setScale(screen.offsetWidth / SOCIAL_POST_CANVAS.width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(screen);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="absolute inset-0">
      <div
        className={cn(
          "absolute top-0 left-0 origin-top-left select-none",
          scale === null && "invisible",
          className,
        )}
        style={{
          width: SOCIAL_POST_CANVAS.width,
          height: SOCIAL_POST_CANVAS.height,
          transform: `scale(${scale ?? 1})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
