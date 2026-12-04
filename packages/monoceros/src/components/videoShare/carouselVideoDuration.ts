import type { VideoShareVideo } from "./types";

export const MAX_CAROUSEL_VIDEO_SEC = 60;

export const carouselVideosOverDuration = (
  videos: Pick<VideoShareVideo, "videoId" | "kind" | "durationSec">[],
) =>
  videos.filter(
    (v) =>
      (v.kind ?? "video") === "video" &&
      v.durationSec != null &&
      Math.round(v.durationSec) > MAX_CAROUSEL_VIDEO_SEC,
  );
