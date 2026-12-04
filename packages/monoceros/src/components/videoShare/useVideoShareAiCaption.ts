import { useEffect, useRef, useState } from "react";

import type {
  AiCaptionContext,
  AiCaptionPatch,
  VideoShareAiCaption,
} from "./types";
import type {
  VideoShareActions,
  VideoShareActiveState,
} from "./useVideoShareMultiState";

interface UseVideoShareAiCaptionOptions {
  aiCaption?: VideoShareAiCaption;
  activeVideoId: string;
  activeState: VideoShareActiveState;
  actions: VideoShareActions;
  // Controlled `open` from the parent Dialog. When it flips closed we need to
  // abort in-flight generations and reset state so a reopen starts clean.
  open?: boolean;
}

const isAbortError = (error: unknown): boolean =>
  error instanceof DOMException && error.name === "AbortError";

export const useVideoShareAiCaption = ({
  aiCaption,
  activeVideoId,
  activeState,
  actions,
  open,
}: UseVideoShareAiCaptionOptions) => {
  const [generatingPlatforms, setGeneratingPlatforms] = useState<Set<string>>(
    () => new Set(),
  );
  const controllersRef = useRef<Map<string, AbortController>>(new Map());

  useEffect(() => {
    // Only fires in controlled mode (when `open` is provided).
    // Uncontrolled callers rely on the unmount cleanup below.
    if (!open) {
      for (const controller of controllersRef.current.values()) {
        controller.abort();
      }
      controllersRef.current.clear();
      setGeneratingPlatforms(new Set());
    }
  }, [open]);

  useEffect(
    () => () => {
      for (const controller of controllersRef.current.values()) {
        controller.abort();
      }
      controllersRef.current.clear();
    },
    [],
  );

  const applyPatch = (platformId: string, patch: AiCaptionPatch) => {
    switch (platformId) {
      case "INSTAGRAM":
        if (patch.caption !== undefined) {
          actions.setInstagramCaption(patch.caption);
        }
        return;
      case "FACEBOOK":
        if (patch.caption !== undefined) {
          actions.setFacebookCaption(patch.caption);
        }
        if (patch.title !== undefined) {
          actions.setFacebookTitle(patch.title);
        }
        return;
      case "TIKTOK":
        if (patch.caption !== undefined) {
          actions.setTikTokCaption(patch.caption);
        }
        return;
      case "YOUTUBE":
        if (patch.title !== undefined) {
          actions.setYouTubeTitle(patch.title);
        }
        if (patch.description !== undefined) {
          actions.setYouTubeDescription(patch.description);
        }
        return;
    }
  };

  const buildContext = (platformId: string): AiCaptionContext => {
    const base: AiCaptionContext = { videoId: activeVideoId };
    if (platformId === "INSTAGRAM") {
      return {
        ...base,
        contentFormat: activeState.instagram.contentFormat,
        shareAsPost: activeState.instagram.shareAsPost,
      };
    }
    if (platformId === "FACEBOOK") {
      return {
        ...base,
        contentFormat: activeState.facebook.contentFormat,
        facebookCaption: activeState.facebook.caption,
      };
    }
    return base;
  };

  const generate = async (platformId: string) => {
    if (!aiCaption) return;

    controllersRef.current.get(platformId)?.abort();
    const controller = new AbortController();
    controllersRef.current.set(platformId, controller);

    setGeneratingPlatforms((prev) => {
      const next = new Set(prev);
      next.add(platformId);
      return next;
    });

    try {
      const stream = aiCaption.generate(
        platformId,
        buildContext(platformId),
        controller.signal,
      );
      for await (const patch of stream) {
        if (controller.signal.aborted) return;
        applyPatch(platformId, patch);
      }
    } catch (error) {
      if (!isAbortError(error)) {
        aiCaption.onError?.(error);
      }
    } finally {
      // Only the call that still owns the slot should clear state.
      // A newer generate() may have taken over and we don't want to clobber it.
      if (controllersRef.current.get(platformId) === controller) {
        controllersRef.current.delete(platformId);
        setGeneratingPlatforms((prev) => {
          if (!prev.has(platformId)) return prev;
          const next = new Set(prev);
          next.delete(platformId);
          return next;
        });
      }
    }
  };

  const handlerFor = (platformId: string) =>
    aiCaption ? () => generate(platformId) : undefined;

  const isGeneratingFor = (platformId: string) =>
    generatingPlatforms.has(platformId);

  return { handlerFor, isGeneratingFor };
};
