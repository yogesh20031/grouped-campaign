import { cn } from "../../../lib/utils";
import { ChevronsUp } from "lucide-react";

import type { ThumbnailCue } from "../thumbnails/parse-thumbnails-vtt";
import { cssVars } from "../thumbnails/css-vars";
import { findThumbnailIndex } from "../thumbnails/parse-thumbnails-vtt";

const PRECISE_NEIGHBOURS = 2;
const PILL_CLASS_NAME =
  "bg-background/80 text-foreground rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap tabular-nums backdrop-blur-sm";

const getTileScale = (cue: ThumbnailCue, maxSize: number) =>
  maxSize / Math.max(cue.width, cue.height);

export const getPrecisePixelsPerSecond = (cue: ThumbnailCue, maxSize: number) =>
  (cue.width * getTileScale(cue, maxSize)) / (cue.end - cue.start);

type VideoPlayerSeekPreviewProps = {
  cues: ThumbnailCue[];
  seconds: number;
  timeLabel: string;
  x: number;
  barWidth: number;
  previewSize: number;
  preciseSize: number;
  isPrecise: boolean;
  showCard: boolean;
  showHint: boolean;
};

export function VideoPlayerSeekPreview({
  cues,
  seconds,
  timeLabel,
  x,
  barWidth,
  previewSize,
  preciseSize,
  isPrecise,
  showCard,
  showHint,
}: VideoPlayerSeekPreviewProps) {
  const index = findThumbnailIndex(cues, seconds);
  if (index < 0 || (!isPrecise && !showCard)) return null;
  const cue = cues[index];

  if (isPrecise) {
    const strip = cues.slice(
      Math.max(0, index - PRECISE_NEIGHBOURS),
      index + PRECISE_NEIGHBOURS + 1,
    );
    return (
      <div
        data-testid="seek-precise-strip"
        className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-3 flex -translate-x-1/2 flex-col items-center gap-2"
      >
        <div className="flex items-center gap-1">
          {strip.map((item) => (
            <ThumbnailTile
              key={item.start}
              cue={item}
              maxSize={preciseSize}
              className={cn(
                "rounded-md transition-opacity",
                item === cue ? "ring-primary ring-2" : "opacity-60",
              )}
            />
          ))}
        </div>
        <span className={PILL_CLASS_NAME}>{timeLabel}</span>
      </div>
    );
  }

  const halfCard = (cue.width * getTileScale(cue, previewSize)) / 2;
  const left = Math.min(
    Math.max(x, halfCard),
    Math.max(halfCard, barWidth - halfCard),
  );

  return (
    <div
      style={cssVars({ "--preview-left": `${left}px` })}
      data-testid="seek-preview"
      className="pointer-events-none absolute bottom-full left-(--preview-left) z-20 mb-3 flex -translate-x-1/2 flex-col items-center gap-2"
    >
      {showHint ? (
        <span className={cn(PILL_CLASS_NAME, "flex items-center gap-1")}>
          <ChevronsUp size={14} aria-hidden />
          Pull up for precise seeking
        </span>
      ) : null}
      <ThumbnailTile
        cue={cue}
        maxSize={previewSize}
        className="border-border rounded-xl border-2 shadow-lg"
      />
      <span className={PILL_CLASS_NAME}>{timeLabel}</span>
    </div>
  );
}

type ThumbnailTileProps = {
  cue: ThumbnailCue;
  maxSize: number;
  className?: string;
};

function ThumbnailTile({ cue, maxSize, className }: ThumbnailTileProps) {
  const scale = getTileScale(cue, maxSize);

  return (
    <div
      style={cssVars({
        "--tile-width": `${cue.width * scale}px`,
        "--tile-height": `${cue.height * scale}px`,
      })}
      className={cn(
        "bg-muted relative h-(--tile-height) w-(--tile-width) shrink-0 overflow-hidden",
        className,
      )}
    >
      <div
        style={cssVars({
          "--sprite-image": `url("${cue.imageUrl.replaceAll('"', "%22")}")`,
          "--sprite-x": `-${cue.x}px`,
          "--sprite-y": `-${cue.y}px`,
          "--cue-width": `${cue.width}px`,
          "--cue-height": `${cue.height}px`,
          "--tile-scale": String(scale),
        })}
        className="absolute top-0 left-0 h-(--cue-height) w-(--cue-width) origin-top-left scale-(--tile-scale) bg-(image:--sprite-image) [background-position:var(--sprite-x)_var(--sprite-y)] bg-no-repeat"
      />
    </div>
  );
}
