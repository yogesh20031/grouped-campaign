import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../Tooltips/Tooltips";
import { cn } from "../../../lib/utils";

export interface VideoSegment {
  start: number;
  end: number;
  description: string;
}

interface VideoPlayerSegmentsProps {
  segments: VideoSegment[];
  duration: number;
  isFullscreen: boolean;
  onSegmentClick: (segment: VideoSegment) => void;
}

export const VideoPlayerSegments = ({
  segments,
  duration,
  isFullscreen,
  onSegmentClick,
}: VideoPlayerSegmentsProps) => {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  if (segments.length === 0 || !Number.isFinite(duration) || duration <= 0) {
    return null;
  }

  return (
    <div className="relative">
      {/* Segment range bars */}
      {segments.map((segment, idx) => {
        const startPercent = (segment.start / duration) * 100;
        const endPercent = (segment.end / duration) * 100;
        const width = endPercent - startPercent;

        return (
          <div
            key={`segment-range-${idx}`}
            className="pointer-events-none absolute top-3 h-1 rounded bg-white"
            style={{
              left: `${startPercent}%`,
              width: `${width}%`,
            }}
          />
        );
      })}

      {/* Segment markers */}
      {segments.map((segment, idx) => {
        const startPercent = (segment.start / duration) * 100;
        const endPercent = (segment.end / duration) * 100;
        const middlePercent = (startPercent + endPercent) / 2;
        const isHovered = hoveredSegment === `segment-${idx}`;

        return (
          <div
            key={`segment-${idx}`}
            className={cn(
              "pointer-events-auto absolute -top-1",
              isFullscreen && "-top-4.5",
            )}
            style={{
              left: `${middlePercent}%`,
              transform: "translateX(-50%)",
            }}
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex flex-col items-center">
                  <div
                    className={cn(
                      "h-1.5 w-1.5 cursor-pointer rounded-full transition-all",
                      isFullscreen && "h-3 w-3",
                      isHovered ? "bg-primary shadow-lg" : "bg-primary/70",
                    )}
                    onMouseEnter={() => setHoveredSegment(`segment-${idx}`)}
                    onMouseLeave={() => setHoveredSegment(null)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSegmentClick(segment);
                    }}
                    data-testid={`seek-segment-${idx}`}
                  />

                  <div
                    className={cn(
                      "via-primary h-2.5 w-px bg-linear-to-b from-transparent to-white transition-all",
                      isFullscreen && "h-5",
                    )}
                  />
                </div>
              </TooltipTrigger>
              <TooltipContent side="top">
                <div className="flex flex-col gap-1">
                  <span className="font-semibold">{segment.description}</span>
                </div>
              </TooltipContent>
            </Tooltip>
          </div>
        );
      })}
    </div>
  );
};
