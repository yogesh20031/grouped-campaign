import { useEffect, useState } from "react";

import type { ThumbnailCue } from "./parse-thumbnails-vtt";
import { parseThumbnailsVtt } from "./parse-thumbnails-vtt";

const NO_CUES: ThumbnailCue[] = [];
const cache = new Map<string, Promise<ThumbnailCue[]>>();

const loadThumbnails = (vttUrl: string) => {
  const cached = cache.get(vttUrl);
  if (cached) return cached;
  const request = fetch(vttUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`Thumbnails VTT ${response.status}`);
      return response.text();
    })
    .then((text) => parseThumbnailsVtt(text, vttUrl))
    .catch((error: unknown) => {
      cache.delete(vttUrl);
      throw error;
    });
  cache.set(vttUrl, request);
  return request;
};

export const clearVideoThumbnailsCache = () => cache.clear();

export function useVideoThumbnails(vttUrl: string | null | undefined) {
  const [loaded, setLoaded] = useState<{
    url: string;
    cues: ThumbnailCue[];
  } | null>(null);

  useEffect(() => {
    if (!vttUrl) return;
    let isCancelled = false;
    loadThumbnails(vttUrl)
      .then((cues) => {
        if (!isCancelled) setLoaded({ url: vttUrl, cues });
      })
      .catch(() => {
        if (!isCancelled) setLoaded({ url: vttUrl, cues: NO_CUES });
      });
    return () => {
      isCancelled = true;
    };
  }, [vttUrl]);

  return vttUrl && loaded?.url === vttUrl ? loaded.cues : NO_CUES;
}
