import type { VideoShareVideo } from "./types";

export type ShareGrouping = "separate" | "carousel";

export const resolveShareGrouping = (
  items: Pick<VideoShareVideo, "kind">[],
): ShareGrouping => {
  const imageCount = items.filter((i) => i.kind === "image").length;
  if (imageCount >= 2) return "carousel";
  if (imageCount >= 1 && items.length > imageCount) return "carousel";
  return "separate";
};
