import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { AnimatePresence, motion } from "motion/react";

import type { VideoShareVideo } from "./types";

export interface VideoShareVideoTabsProps {
  videos: VideoShareVideo[];
  activeVideoId: string;
  onSelectVideo: (videoId: string) => void;
  onRemoveVideo?: (videoId: string) => void;
}

export const VideoShareVideoTabs = ({
  videos,
  activeVideoId,
  onSelectVideo,
  onRemoveVideo,
}: VideoShareVideoTabsProps) => {
  if (videos.length === 0) return null;

  const hasMultipleVideos = videos.length > 1;
  const allImages = videos.every((video) => video.kind === "image");
  const noun = allImages ? "image" : "video";
  const heading = hasMultipleVideos ? `Selected ${noun}s` : `Selected ${noun}`;
  const getVideoLabel = (video: VideoShareVideo, index: number) => {
    const itemNoun = video.kind === "image" ? "Image" : "Video";
    return hasMultipleVideos ? `${itemNoun} ${index + 1}` : itemNoun;
  };

  return (
    <div className="space-y-2">
      {!onRemoveVideo && <p className="text-sm font-medium">{heading}</p>}
      <div className="flex flex-wrap gap-3 pt-2">
        <AnimatePresence initial={false}>
          {videos.map((video, index) => {
            const selected = video.videoId === activeVideoId;
            const label = getVideoLabel(video, index);

            return (
              <motion.div
                key={video.videoId}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="relative shrink-0"
              >
                <button
                  type="button"
                  aria-label={`Select ${label}`}
                  aria-pressed={selected}
                  onClick={() => onSelectVideo(video.videoId)}
                  className={[
                    "group focus-visible:ring-primary relative h-28 w-20 cursor-pointer overflow-hidden rounded-lg border bg-neutral-100 text-left transition duration-200 ease-out outline-none focus-visible:ring-2 active:scale-[0.97]",
                    selected
                      ? "border-primary ring-primary/25 ring-2"
                      : "hover:border-primary/40",
                  ].join(" ")}
                >
                  {video.thumbnailUrl ? (
                    <img
                      src={video.thumbnailUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-neutral-200 text-xs font-medium text-neutral-500">
                      {label}
                    </div>
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-black/55 px-2 py-1 text-xs font-medium text-white">
                    {label}
                  </span>
                </button>
                {onRemoveVideo && (
                  <button
                    type="button"
                    aria-label={`Remove ${label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemoveVideo(video.videoId);
                    }}
                    className="absolute -top-1.5 -right-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-neutral-800 text-white shadow-sm transition duration-200 ease-out outline-none hover:scale-110 hover:bg-neutral-600 focus-visible:ring-2 focus-visible:ring-neutral-500 active:scale-90"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={12} />
                  </button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};
