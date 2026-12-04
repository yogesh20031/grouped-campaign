import { useCallback, useEffect, useRef } from "react";
import { cn } from "../../../lib/utils";
import { FastForward, Rewind } from "lucide-react";

interface VideoPlayerGesturesProps {
  playerRef: React.RefObject<HTMLVideoElement | null>;
  duration: number;
  isFullscreen: boolean;
  isPlaying: boolean;
  seekSeconds: number;
  disableSeek?: boolean;
  showSeekFlash: "backward" | "forward" | null;
  onSeek: (seconds: number) => void;
  onTogglePlay: () => void;
  onShowPlayPauseFlash: (type: "play" | "pause") => void;
  onShowSeekFlash: (direction: "backward" | "forward" | null) => void;
  onControlInteraction: () => void;
}

export const VideoPlayerGestures = ({
  playerRef,
  duration,
  isFullscreen,
  isPlaying,
  seekSeconds,
  disableSeek = false,
  showSeekFlash,
  onSeek,
  onTogglePlay,
  onShowPlayPauseFlash,
  onShowSeekFlash,
  onControlInteraction,
}: VideoPlayerGesturesProps) => {
  const lastTapTimeRef = useRef<number>(0);
  const lastTapSideRef = useRef<"left" | "right" | null>(null);
  const longPressTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const longPressIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );

  const handleDoubleTap = useCallback(
    (side: "left" | "right") => (e: React.MouseEvent | React.TouchEvent) => {
      e.stopPropagation();
      const now = Date.now();
      const timeSinceLastTap = now - lastTapTimeRef.current;

      if (longPressTimeoutRef.current) {
        clearTimeout(longPressTimeoutRef.current);
        longPressTimeoutRef.current = null;
      }

      if (longPressIntervalRef.current) {
        clearTimeout(longPressIntervalRef.current);
        longPressIntervalRef.current = null;
      }

      if (timeSinceLastTap < 300 && lastTapSideRef.current === side) {
        if (!disableSeek) {
          const seconds = side === "left" ? -seekSeconds : seekSeconds;
          onSeek(seconds);
          onShowSeekFlash(side === "left" ? "backward" : "forward");
          setTimeout(() => onShowSeekFlash(null), 500);
        }

        lastTapTimeRef.current = 0;
        lastTapSideRef.current = null;
      } else {
        lastTapTimeRef.current = now;
        lastTapSideRef.current = side;

        longPressIntervalRef.current = setTimeout(() => {
          onTogglePlay();
          onShowPlayPauseFlash(isPlaying ? "pause" : "play");
          onControlInteraction();
          lastTapTimeRef.current = 0;
          lastTapSideRef.current = null;
        }, 300);
      }
    },
    [
      onSeek,
      seekSeconds,
      onTogglePlay,
      onShowPlayPauseFlash,
      onControlInteraction,
      isPlaying,
      onShowSeekFlash,
      disableSeek,
    ],
  );

  const handleLongPressStart = useCallback(
    (side: "left" | "right") => (e: React.MouseEvent | React.TouchEvent) => {
      e.stopPropagation();
      if (disableSeek) return;

      if (longPressTimeoutRef.current) {
        clearTimeout(longPressTimeoutRef.current);
        longPressTimeoutRef.current = null;
      }

      if (longPressIntervalRef.current) {
        clearInterval(longPressIntervalRef.current as unknown as number);
      }

      const longPressTimeout = setTimeout(() => {
        onShowSeekFlash(side === "left" ? "backward" : "forward");

        const player = playerRef.current;
        if (player) {
          longPressIntervalRef.current = setInterval(() => {
            const seekAmount = side === "left" ? -2 : 2;
            player.currentTime = Math.max(
              0,
              Math.min(duration, player.currentTime + seekAmount),
            );
          }, 100);
        }
      }, 300);

      longPressIntervalRef.current = longPressTimeout;
    },
    [playerRef, duration, onShowSeekFlash, disableSeek],
  );

  const handleLongPressEnd = useCallback(() => {
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }

    if (longPressIntervalRef.current) {
      clearInterval(longPressIntervalRef.current);
      longPressIntervalRef.current = null;
    }
    onShowSeekFlash(null);
  }, [onShowSeekFlash]);

  useEffect(() => {
    return () => {
      if (longPressTimeoutRef.current) {
        clearTimeout(longPressTimeoutRef.current);
        longPressTimeoutRef.current = null;
      }

      if (longPressIntervalRef.current) {
        clearInterval(longPressIntervalRef.current);
        clearTimeout(longPressIntervalRef.current);
        longPressIntervalRef.current = null;
      }
    };
  }, []);

  return (
    <>
      <div className="pointer-events-none absolute inset-0 flex">
        <div
          className="pointer-events-auto h-full w-1/3"
          onClick={handleDoubleTap("left")}
          onMouseDown={handleLongPressStart("left")}
          onMouseUp={handleLongPressEnd}
          onMouseLeave={handleLongPressEnd}
          onTouchStart={handleLongPressStart("left")}
          onTouchEnd={handleLongPressEnd}
          data-testid="tap-left"
        />
        <div className="h-full w-1/3" />
        <div
          className="pointer-events-auto h-full w-1/3"
          onClick={handleDoubleTap("right")}
          onMouseDown={handleLongPressStart("right")}
          onMouseUp={handleLongPressEnd}
          onMouseLeave={handleLongPressEnd}
          onTouchStart={handleLongPressStart("right")}
          onTouchEnd={handleLongPressEnd}
          data-testid="tap-right"
        />
      </div>

      {showSeekFlash && (
        <div
          className={cn(
            "pointer-events-none absolute inset-0 flex items-center",
            showSeekFlash === "backward"
              ? "justify-start pl-12"
              : "justify-end pr-12",
          )}
        >
          <div className="rounded-full bg-white/10 p-1">
            {showSeekFlash === "backward" ? (
              <Rewind size={isFullscreen ? 20 : 16} className="text-white" />
            ) : (
              <FastForward
                size={isFullscreen ? 20 : 16}
                className="text-white"
              />
            )}
          </div>
        </div>
      )}
    </>
  );
};
