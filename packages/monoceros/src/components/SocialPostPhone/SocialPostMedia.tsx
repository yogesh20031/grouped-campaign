"use client";

import type { MotionValue } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Image01Icon, PlayIcon, Video01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
} from "motion/react";

import { cn } from "../../lib/utils";

export interface SocialPostMediaProps {
  posterUrl?: string | null;
  videoUrl?: string | null;
  /** Written with the video's position, 0 → 1, for the app's progress bar. */
  progress?: MotionValue<number>;
  /** The screen it sits on: a vertical video's black, a feed's card. */
  tone?: "dark" | "light";
  /** Replaces the play / pause tap, e.g. a carousel's "next". */
  onTap?: () => void;
  /** Names `onTap` for assistive tech. */
  tapLabel?: string;
  className?: string;
}

// URLs are often signed and expire: a failed still leaves the kind's icon,
// a failed video leaves the still.
export function SocialPostMedia({
  posterUrl,
  videoUrl,
  progress: progressProp,
  tone = "dark",
  onTap,
  tapLabel,
  className,
}: SocialPostMediaProps) {
  const reduceMotion = useReducedMotion();
  const ownProgress = useMotionValue(0);
  const progress = progressProp ?? ownProgress;
  const ref = useRef<HTMLVideoElement>(null);
  const poster = posterUrl || null;
  const [posterState, setPosterState] = useState<
    "loading" | "loaded" | "failed"
  >("loading");
  const [stillFor, setStillFor] = useState(poster);
  if (poster !== stillFor) {
    setStillFor(poster);
    setPosterState("loading");
  }
  const [videoFailed, setVideoFailed] = useState(false);
  const [inView, setInView] = useState(false);
  // "auto" plays while on screen unless motion is reduced; a tap decides.
  const [choice, setChoice] = useState<"auto" | "play" | "pause">("auto");
  const wanted = choice === "play" || (choice === "auto" && !reduceMotion);
  const playing = inView && wanted;
  const video = videoUrl && !videoFailed ? videoUrl : null;

  useEffect(() => {
    progress.set(0);
  }, [video, progress]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.4 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [video]);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (!playing) {
      element.pause();
      return;
    }
    // Blocked autoplay shows the play button; a pause cutting in is fine.
    element.play().catch((error: unknown) => {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        setChoice("pause");
      }
    });
  }, [playing, video]);

  useAnimationFrame(() => {
    const element = ref.current;
    if (!element || element.paused || !element.duration) return;
    progress.set(element.currentTime / element.duration);
  });

  const fallback = (
    <HugeiconsIcon
      icon={videoUrl ? Video01Icon : Image01Icon}
      className={cn(
        "size-8",
        tone === "dark" ? "text-white/35" : "text-muted-foreground/60",
      )}
    />
  );

  const still = poster && posterState !== "failed" && (
    <img
      key={poster}
      src={poster}
      alt=""
      decoding="async"
      draggable={false}
      onLoad={() => setPosterState("loaded")}
      onError={() => setPosterState("failed")}
      className={cn(
        "absolute inset-0 size-full object-cover transition-opacity duration-300 ease-out motion-reduce:transition-none",
        posterState === "loaded" ? "opacity-100" : "opacity-0",
      )}
    />
  );

  const box = cn(
    "relative grid place-items-center overflow-hidden",
    tone === "dark" ? "bg-neutral-900" : "bg-muted",
    className,
  );

  if (!video && !onTap) {
    return (
      <div aria-hidden className={box}>
        {fallback}
        {still}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onTap ?? (() => setChoice(playing ? "pause" : "play"))}
      aria-label={
        onTap ? (tapLabel ?? "Next") : playing ? "Pause video" : "Play video"
      }
      className={cn(box, "cursor-pointer outline-none")}
    >
      {fallback}
      {still}
      {video && (
        <video
          ref={ref}
          key={video}
          src={video}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          poster={poster ?? undefined}
          onError={() => setVideoFailed(true)}
          className="absolute inset-0 size-full object-cover"
        />
      )}
      {video && !playing && (
        <span
          aria-hidden
          className="absolute grid size-12 place-items-center rounded-full bg-black/35 text-white"
        >
          <HugeiconsIcon icon={PlayIcon} size={22} className="ml-0.5" />
        </span>
      )}
    </button>
  );
}
