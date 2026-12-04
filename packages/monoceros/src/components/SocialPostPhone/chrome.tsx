"use client";

import type { IconSvgElement } from "@hugeicons/react";
import type { MotionValue } from "motion/react";
import type { ReactNode } from "react";
import { useState } from "react";
import { Add01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { motion } from "motion/react";

import { cn } from "../../lib/utils";

// Sizes are px at `SOCIAL_POST_DESIGN_WIDTH`, before the screen scales.

export function Scrim() {
  return (
    <span
      aria-hidden
      className="absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/45 to-transparent"
    />
  );
}

export function CaptionShade({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-10 bg-linear-to-t from-black/70 to-transparent pt-8">
      {children}
    </div>
  );
}

/** The account's picture, else its name's initial on the brand colour. */
export function Avatar({
  size,
  url,
  name,
  square,
  className,
}: {
  size: number;
  url?: string | null;
  name: string;
  square?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const initial = name.replace(/^@/, "").trim().charAt(0).toUpperCase();
  return (
    <span
      aria-hidden
      className={cn(
        "bg-primary text-primary-foreground grid shrink-0 place-items-center overflow-hidden font-semibold",
        square ? "rounded-md" : "rounded-full",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.45) }}
    >
      {url && !failed ? (
        <img
          src={url}
          alt=""
          draggable={false}
          onError={() => setFailed(true)}
          className="size-full bg-white object-cover"
        />
      ) : (
        initial || "·"
      )}
    </span>
  );
}

export interface RailItem {
  icon: IconSvgElement;
  label?: string;
}

export function ActionRail({
  items,
  top,
  bottom,
  className,
}: {
  items: RailItem[];
  top?: ReactNode;
  bottom?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "absolute right-1.5 bottom-[5.25rem] z-10 flex w-9 flex-col items-center gap-3 drop-shadow-[0_1px_2px_rgb(0_0_0/0.5)]",
        className,
      )}
    >
      {top}
      {items.map((item, i) => (
        <div key={i} className="flex flex-col items-center gap-0.5">
          <HugeiconsIcon icon={item.icon} size={19} />
          {item.label && (
            <span className="text-[9px] leading-none font-semibold">
              {item.label}
            </span>
          )}
        </div>
      ))}
      {bottom}
    </div>
  );
}

export function Progress({
  progress,
  className,
}: {
  progress: MotionValue<number>;
  className?: string;
}) {
  return (
    <div className="h-0.5 w-full bg-white/25">
      <motion.div
        className={cn("h-full origin-left", className)}
        style={{ scaleX: progress }}
      />
    </div>
  );
}

/** A `null` slot renders `center` instead of an icon. */
export function TabBar({
  icons,
  active,
  center,
  className,
}: {
  icons: (IconSvgElement | null)[];
  active: number;
  center?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative z-10 flex h-10 shrink-0 items-start justify-around bg-black px-3 pt-2 text-white",
        className,
      )}
    >
      {icons.map((icon, i) =>
        icon ? (
          <HugeiconsIcon
            key={i}
            icon={icon}
            size={17}
            className={i === active ? undefined : "opacity-60"}
          />
        ) : (
          <span key={i}>{center}</span>
        ),
      )}
    </div>
  );
}

/** TikTok's create button: white pill with the cyan and red offset edges. */
export function TikTokCreate() {
  return (
    <span className="relative block h-[17px] w-[26px]">
      <span className="absolute inset-y-0 left-0 w-[23px] rounded-[5px] bg-[#25f4ee]" />
      <span className="absolute inset-y-0 right-0 w-[23px] rounded-[5px] bg-[#fe2c55]" />
      <span className="absolute inset-y-0 left-[1.5px] grid w-[23px] place-items-center rounded-[5px] bg-white text-black">
        <HugeiconsIcon icon={Add01Icon} size={12} strokeWidth={3} />
      </span>
    </span>
  );
}

const TOKEN = /(#[\p{L}\p{N}_]+|@[\p{L}\p{N}_.]+|https?:\/\/\S+)/u;

// Line breaks fold into spaces because the layouts clamp the caption.
export function CaptionText({
  text,
  tagClassName,
  linkClassName = tagClassName,
}: {
  text: ReactNode;
  tagClassName?: string;
  linkClassName?: string;
}) {
  if (typeof text !== "string") return <>{text}</>;
  const parts = text.replace(/\s*\r?\n\s*/g, " ").split(TOKEN);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 0 ? (
          part
        ) : (
          <span
            key={i}
            className={part.startsWith("http") ? linkClassName : tagClassName}
          >
            {part}
          </span>
        ),
      )}
    </>
  );
}
