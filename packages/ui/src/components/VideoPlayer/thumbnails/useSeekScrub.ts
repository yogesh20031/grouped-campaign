import type { PointerEvent } from "react";
import { useCallback, useRef, useState } from "react";

export type SeekHover = {
  x: number;
  width: number;
  ratio: number;
};

type PreciseScrub = {
  anchorX: number;
  anchorSeconds: number;
  seconds: number;
};

type UseSeekScrubOptions = {
  duration: number;
  precisePixelsPerSecond: number | null;
  onPreciseSeek: (seconds: number) => void;
};

const PULL_UP_ENTER_PX = 40;
const PULL_UP_EXIT_PX = 16;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const readPointer = (event: PointerEvent<HTMLElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = clamp(event.clientX - rect.left, 0, rect.width);
  return {
    hover: { x, width: rect.width, ratio: rect.width ? x / rect.width : 0 },
    pullUp: rect.top - event.clientY,
  };
};

export function useSeekScrub({
  duration,
  precisePixelsPerSecond,
  onPreciseSeek,
}: UseSeekScrubOptions) {
  const [hover, setHover] = useState<SeekHover | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [preciseSeconds, setPreciseSeconds] = useState<number | null>(null);
  const isDraggingRef = useRef(false);
  const preciseRef = useRef<PreciseScrub | null>(null);

  const setPrecise = (next: PreciseScrub | null) => {
    preciseRef.current = next;
    setPreciseSeconds(next ? next.seconds : null);
  };

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    setHover(readPointer(event).hover);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const pointer = readPointer(event);
    setHover(pointer.hover);
    if (!isDraggingRef.current || precisePixelsPerSecond === null) return;

    const current = preciseRef.current;
    if (!current) {
      if (pointer.pullUp < PULL_UP_ENTER_PX) return;
      const seconds = pointer.hover.ratio * duration;
      setPrecise({ anchorX: event.clientX, anchorSeconds: seconds, seconds });
      return;
    }
    if (pointer.pullUp < PULL_UP_EXIT_PX) {
      setPrecise(null);
      return;
    }
    const seconds = clamp(
      current.anchorSeconds +
        (event.clientX - current.anchorX) / precisePixelsPerSecond,
      0,
      duration,
    );
    setPrecise({ ...current, seconds });
    onPreciseSeek(seconds);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    isDraggingRef.current = false;
    setIsDragging(false);
    setPrecise(null);
    if (event.pointerType !== "mouse") setHover(null);
  };

  const handlePointerLeave = () => {
    if (!isDraggingRef.current) setHover(null);
  };

  const getPreciseSeconds = useCallback(
    () => preciseRef.current?.seconds ?? null,
    [],
  );

  return {
    hover,
    isDragging,
    preciseSeconds,
    getPreciseSeconds,
    barHandlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
      onPointerLeave: handlePointerLeave,
    },
  };
}
