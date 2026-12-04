import { useEffect, useReducer, useRef, useState } from "react";

import type {
  ContentFormat,
  ScheduleType,
  TikTokCommercialContentType,
  TikTokPrivacyLevel,
  TikTokSettings,
} from "../CaptionEditor";
import type {
  VideoShareCollaboratorState,
  VideoShareFacebookState,
  VideoShareInstagramState,
  VideoShareScheduleEntry,
  VideoShareState,
  VideoShareSubmitVideo,
  VideoShareTikTokState,
  VideoShareVideo,
  VideoShareYouTubeState,
} from "./types";
import {
  mergeVideoShareState,
  normalizeCollaboratorIdentifiers,
} from "./types";

type VideoShareMultiAction =
  | { type: "syncVideos"; videos: VideoShareVideo[] }
  | { type: "togglePlatform"; videoId: string; platformId: string }
  | {
      type: "updateInstagram";
      videoId: string;
      patch: Partial<VideoShareInstagramState>;
    }
  | {
      type: "updateFacebook";
      videoId: string;
      patch: Partial<VideoShareFacebookState>;
    }
  | {
      type: "updateTikTok";
      videoId: string;
      patch: Partial<VideoShareTikTokState>;
    }
  | {
      type: "updateTikTokSettings";
      videoId: string;
      patch: Partial<TikTokSettings>;
    }
  | {
      type: "updateTikTokPerAccountSettings";
      videoId: string;
      linkId: string;
      patch: Partial<TikTokSettings>;
    }
  | {
      type: "setTikTokSettingsMode";
      videoId: string;
      mode: import("../CaptionEditor").TikTokSettingsMode;
    }
  | {
      type: "updateYouTube";
      videoId: string;
      patch: Partial<VideoShareYouTubeState>;
    }
  | {
      type: "updateSchedule";
      videoId: string;
      platformId: string;
      patch: Partial<VideoShareScheduleEntry>;
    }
  | {
      type: "addPlatformMention";
      videoId: string;
      platformId: string;
      mention: string;
    }
  | {
      type: "removePlatformMention";
      videoId: string;
      platformId: string;
      mention: string;
    }
  | {
      type: "addPlatformHashtag";
      videoId: string;
      platformId: string;
      tag: string;
    }
  | {
      type: "removePlatformHashtag";
      videoId: string;
      platformId: string;
      tag: string;
    }
  | {
      type: "setCollaboratorEnabled";
      videoId: string;
      platformId: string;
      enabled: boolean;
    }
  | {
      type: "setCollaboratorIdentifiers";
      videoId: string;
      platformId: string;
      identifiers: string[];
    }
  | { type: "syncFromActive"; sourceVideoId: string }
  | { type: "reset"; videos: VideoShareVideo[] };

const defaultScheduleEntry: VideoShareScheduleEntry = {
  type: "immediate",
  dateTime: null,
  timezone: undefined,
};

const normalizeMention = (value: string) => value.trim().replace(/^@+/, "");
const normalizeHashtag = (value: string) => value.trim().replace(/^#+/, "");

const CAROUSEL_SUPPORTED_PLATFORMS = ["INSTAGRAM"];

function updatePlatformMentions(
  state: VideoShareState,
  platformId: string,
  updater: (current: string[]) => string[],
): VideoShareState {
  const current = state.platformMentions[platformId] ?? [];
  return {
    ...state,
    platformMentions: {
      ...state.platformMentions,
      [platformId]: updater(current),
    },
  };
}

function updatePlatformHashtags(
  state: VideoShareState,
  platformId: string,
  updater: (current: string[]) => string[],
): VideoShareState {
  const current = state.platformHashtags[platformId] ?? [];
  return {
    ...state,
    platformHashtags: {
      ...state.platformHashtags,
      [platformId]: updater(current),
    },
  };
}

function updateCollaborator(
  state: VideoShareState,
  platformId: string,
  patch: Partial<VideoShareCollaboratorState>,
): VideoShareState {
  const current = state.collaborators[platformId] ?? {
    enabled: false,
    identifiers: [],
  };
  return {
    ...state,
    collaborators: {
      ...state.collaborators,
      [platformId]: { ...current, ...patch },
    },
  };
}

function buildStateByVideoId(videos: VideoShareVideo[]) {
  return Object.fromEntries(
    videos.map((video) => [
      video.videoId,
      mergeVideoShareState(video.initialState, video.kind),
    ]),
  );
}

function updateVideoState(
  states: Record<string, VideoShareState>,
  videoId: string,
  updater: (state: VideoShareState) => VideoShareState,
) {
  const current = states[videoId];
  if (!current) return states;

  return {
    ...states,
    [videoId]: updater(current),
  };
}

function videoShareMultiReducer(
  states: Record<string, VideoShareState>,
  action: VideoShareMultiAction,
): Record<string, VideoShareState> {
  switch (action.type) {
    case "syncVideos": {
      const nextStates: Record<string, VideoShareState> = {};

      for (const video of action.videos) {
        nextStates[video.videoId] =
          states[video.videoId] ??
          mergeVideoShareState(video.initialState, video.kind);
      }

      return nextStates;
    }
    case "togglePlatform":
      return updateVideoState(states, action.videoId, (state) => {
        const selectedPlatforms = state.selectedPlatforms.includes(
          action.platformId,
        )
          ? state.selectedPlatforms.filter((id) => id !== action.platformId)
          : [...state.selectedPlatforms, action.platformId];

        return {
          ...state,
          selectedPlatforms,
        };
      });
    case "updateInstagram":
      return updateVideoState(states, action.videoId, (state) => ({
        ...state,
        instagram: {
          ...state.instagram,
          ...action.patch,
        },
      }));
    case "updateFacebook":
      return updateVideoState(states, action.videoId, (state) => ({
        ...state,
        facebook: {
          ...state.facebook,
          ...action.patch,
        },
      }));
    case "updateTikTok":
      return updateVideoState(states, action.videoId, (state) => ({
        ...state,
        tiktok: {
          ...state.tiktok,
          ...action.patch,
        },
      }));
    case "updateTikTokSettings":
      return updateVideoState(states, action.videoId, (state) => ({
        ...state,
        tiktok: {
          ...state.tiktok,
          settings: {
            ...state.tiktok.settings,
            ...action.patch,
          },
        },
      }));
    case "updateTikTokPerAccountSettings":
      return updateVideoState(states, action.videoId, (state) => ({
        ...state,
        tiktok: {
          ...state.tiktok,
          perAccountSettings: {
            ...state.tiktok.perAccountSettings,
            [action.linkId]: {
              ...state.tiktok.settings,
              ...state.tiktok.perAccountSettings[action.linkId],
              ...action.patch,
            },
          },
        },
      }));
    case "setTikTokSettingsMode":
      return updateVideoState(states, action.videoId, (state) => ({
        ...state,
        tiktok: {
          ...state.tiktok,
          settingsMode: action.mode,
        },
      }));
    case "updateYouTube":
      return updateVideoState(states, action.videoId, (state) => ({
        ...state,
        youtube: {
          ...state.youtube,
          ...action.patch,
        },
      }));
    case "updateSchedule":
      return updateVideoState(states, action.videoId, (state) => {
        const current =
          state.schedule[action.platformId] ?? defaultScheduleEntry;

        return {
          ...state,
          schedule: {
            ...state.schedule,
            [action.platformId]: {
              ...current,
              ...action.patch,
            },
          },
        };
      });
    case "addPlatformMention":
      return updateVideoState(states, action.videoId, (state) => {
        const mention = normalizeMention(action.mention);
        if (!mention) return state;
        return updatePlatformMentions(state, action.platformId, (current) =>
          current.includes(mention) ? current : [...current, mention],
        );
      });
    case "removePlatformMention":
      return updateVideoState(states, action.videoId, (state) =>
        updatePlatformMentions(state, action.platformId, (current) =>
          current.filter((item) => item !== action.mention),
        ),
      );
    case "addPlatformHashtag":
      return updateVideoState(states, action.videoId, (state) => {
        const tag = normalizeHashtag(action.tag);
        if (!tag) return state;
        return updatePlatformHashtags(state, action.platformId, (current) =>
          current.includes(tag) ? current : [...current, tag],
        );
      });
    case "removePlatformHashtag":
      return updateVideoState(states, action.videoId, (state) =>
        updatePlatformHashtags(state, action.platformId, (current) =>
          current.filter((item) => item !== action.tag),
        ),
      );
    case "setCollaboratorEnabled":
      return updateVideoState(states, action.videoId, (state) =>
        updateCollaborator(state, action.platformId, {
          enabled: action.enabled,
          ...(action.enabled ? {} : { identifiers: [] }),
        }),
      );
    case "setCollaboratorIdentifiers":
      return updateVideoState(states, action.videoId, (state) =>
        updateCollaborator(state, action.platformId, {
          identifiers: normalizeCollaboratorIdentifiers(action.identifiers),
        }),
      );
    case "syncFromActive": {
      const source = states[action.sourceVideoId];
      if (!source) return states;
      return Object.fromEntries(Object.keys(states).map((id) => [id, source]));
    }
    case "reset":
      return buildStateByVideoId(action.videos);
    default:
      return states;
  }
}

export interface UseVideoShareMultiStateOptions {
  tiktokDefaults?: Partial<TikTokSettings>;
  sharedMode?: boolean;
}

export function useVideoShareMultiState(
  videos: VideoShareVideo[],
  options?: UseVideoShareMultiStateOptions,
) {
  const tiktokDefaults = options?.tiktokDefaults;
  const sharedMode = options?.sharedMode ?? false;

  const [states, dispatch] = useReducer(
    videoShareMultiReducer,
    videos,
    buildStateByVideoId,
  );
  const [activeVideoId, setActiveVideoId] = useState(
    () => videos[0]?.videoId ?? "",
  );
  const [editorOpen, setEditorOpen] = useState<
    Record<string, Record<string, boolean>>
  >({});

  const tiktokDefaultsApplied = useRef<Set<string>>(new Set());
  const wasSharedModeRef = useRef(false);
  const activeState =
    states[activeVideoId] ??
    mergeVideoShareState(videos[0]?.initialState, videos[0]?.kind);

  useEffect(() => {
    dispatch({ type: "syncVideos", videos });
    setActiveVideoId((current) =>
      videos.some((video) => video.videoId === current)
        ? current
        : (videos[0]?.videoId ?? ""),
    );
  }, [videos]);

  useEffect(() => {
    if (!tiktokDefaults) return;

    for (const video of videos) {
      if (tiktokDefaultsApplied.current.has(video.videoId)) continue;
      tiktokDefaultsApplied.current.add(video.videoId);
      dispatch({
        type: "updateTikTokSettings",
        videoId: video.videoId,
        patch: tiktokDefaults,
      });
    }
  }, [tiktokDefaults, videos]);

  useEffect(() => {
    const enteringSharedMode = sharedMode && !wasSharedModeRef.current;

    if (enteringSharedMode) {
      const currentSelected = states[activeVideoId]?.selectedPlatforms ?? [];
      const disallowed = currentSelected.filter(
        (id) => !CAROUSEL_SUPPORTED_PLATFORMS.includes(id),
      );

      for (const platformId of disallowed) {
        dispatch({
          type: "togglePlatform",
          videoId: activeVideoId,
          platformId,
        });
      }

      dispatch({ type: "syncFromActive", sourceVideoId: activeVideoId });
      setEditorOpen({});
    }

    wasSharedModeRef.current = sharedMode;
  }, [sharedMode, activeVideoId]);

  const targetVideoIds = sharedMode
    ? videos.map((v) => v.videoId)
    : [activeVideoId];

  const broadcast = (
    makeAction: (videoId: string) => VideoShareMultiAction,
  ) => {
    for (const id of targetVideoIds) dispatch(makeAction(id));
  };

  const scheduleFor = (platformId: string) => {
    const schedule = activeState.schedule[platformId] ?? defaultScheduleEntry;

    return {
      scheduleType: schedule.type,
      scheduledDateTime: schedule.dateTime,
      timezone: schedule.timezone,
      onScheduleTypeChange: (type: ScheduleType) =>
        broadcast((videoId) => ({
          type: "updateSchedule",
          videoId,
          platformId,
          patch: { type },
        })),
      onScheduledDateTimeChange: (dateTime: string | null) =>
        broadcast((videoId) => ({
          type: "updateSchedule",
          videoId,
          platformId,
          patch: { dateTime },
        })),
      onTimezoneChange: (timezone: string) =>
        broadcast((videoId) => ({
          type: "updateSchedule",
          videoId,
          platformId,
          patch: { timezone },
        })),
    };
  };

  const isEditorOpen = (platformId: string) =>
    editorOpen[activeVideoId]?.[platformId] ?? true;

  const setPlatformEditorOpen = (
    videoId: string,
    platformId: string,
    open: boolean,
  ) =>
    setEditorOpen((prev) => ({
      ...prev,
      [videoId]: {
        ...prev[videoId],
        [platformId]: open,
      },
    }));

  const resetEditorOpen = () => setEditorOpen({});

  const buildSubmitVideos = (): VideoShareSubmitVideo[] =>
    videos
      .map((video) => {
        const state = states[video.videoId];
        if (!state) return null;

        return {
          videoId: video.videoId,
          kind: video.kind ?? "video",
          state: {
            ...state,
            schedule: Object.fromEntries(
              state.selectedPlatforms.map((id) => [
                id,
                state.schedule[id] ?? defaultScheduleEntry,
              ]),
            ),
          },
        };
      })
      .filter((video): video is VideoShareSubmitVideo => video !== null);

  return {
    activeVideoId,
    activeState,
    states,
    actions: {
      setActiveVideoId,
      togglePlatform: (platformId: string) =>
        broadcast((videoId) => ({
          type: "togglePlatform",
          videoId,
          platformId,
        })),
      setInstagramContentFormat: (contentFormat: ContentFormat[]) =>
        broadcast((videoId) => ({
          type: "updateInstagram",
          videoId,
          patch: { contentFormat },
        })),
      setInstagramCaption: (caption: string) =>
        broadcast((videoId) => ({
          type: "updateInstagram",
          videoId,
          patch: { caption },
        })),
      setInstagramShareAsPost: (shareAsPost: boolean) =>
        broadcast((videoId) => ({
          type: "updateInstagram",
          videoId,
          patch: { shareAsPost },
        })),
      setFacebookContentFormat: (contentFormat: ContentFormat[]) =>
        broadcast((videoId) => ({
          type: "updateFacebook",
          videoId,
          patch: { contentFormat },
        })),
      setFacebookCaption: (caption: string) =>
        broadcast((videoId) => ({
          type: "updateFacebook",
          videoId,
          patch: { caption },
        })),
      setFacebookTitle: (title: string) =>
        broadcast((videoId) => ({
          type: "updateFacebook",
          videoId,
          patch: { title },
        })),
      setFacebookProfileIds: (profileIds: string[]) =>
        broadcast((videoId) => ({
          type: "updateFacebook",
          videoId,
          patch: { profileIds },
        })),
      setInstagramLinkIds: (linkIds: string[]) =>
        broadcast((videoId) => ({
          type: "updateInstagram",
          videoId,
          patch: { linkIds },
        })),
      setTikTokLinkIds: (linkIds: string[]) =>
        broadcast((videoId) => ({
          type: "updateTikTok",
          videoId,
          patch: { linkIds },
        })),
      setYouTubeLinkIds: (linkIds: string[]) =>
        broadcast((videoId) => ({
          type: "updateYouTube",
          videoId,
          patch: { linkIds },
        })),
      setTikTokCaption: (caption: string) =>
        broadcast((videoId) => ({
          type: "updateTikTok",
          videoId,
          patch: { caption },
        })),
      setTikTokPrivacyLevel: (privacyLevel: TikTokPrivacyLevel | "") =>
        broadcast((videoId) => ({
          type: "updateTikTokSettings",
          videoId,
          patch: { privacyLevel },
        })),
      setTikTokAllowComment: (allowComment: boolean) =>
        broadcast((videoId) => ({
          type: "updateTikTokSettings",
          videoId,
          patch: { allowComment },
        })),
      setTikTokAllowDuet: (allowDuet: boolean) =>
        broadcast((videoId) => ({
          type: "updateTikTokSettings",
          videoId,
          patch: { allowDuet },
        })),
      setTikTokAllowStitch: (allowStitch: boolean) =>
        broadcast((videoId) => ({
          type: "updateTikTokSettings",
          videoId,
          patch: { allowStitch },
        })),
      setTikTokCommercialContentEnabled: (commercialContentEnabled: boolean) =>
        broadcast((videoId) => ({
          type: "updateTikTokSettings",
          videoId,
          patch: { commercialContentEnabled },
        })),
      setTikTokCommercialContentType: (
        commercialContentType: TikTokCommercialContentType | null,
      ) =>
        broadcast((videoId) => ({
          type: "updateTikTokSettings",
          videoId,
          patch: { commercialContentType },
        })),
      setTikTokSettingsMode: (
        mode: import("../CaptionEditor").TikTokSettingsMode,
      ) =>
        broadcast((videoId) => ({
          type: "setTikTokSettingsMode",
          videoId,
          mode,
        })),
      setTikTokPerAccountSettings: (
        linkId: string,
        patch: Partial<TikTokSettings>,
      ) =>
        broadcast((videoId) => ({
          type: "updateTikTokPerAccountSettings",
          videoId,
          linkId,
          patch,
        })),
      setTikTokSharedSettings: (patch: Partial<TikTokSettings>) =>
        broadcast((videoId) => ({
          type: "updateTikTokSettings",
          videoId,
          patch,
        })),
      setYouTubeTitle: (title: string) =>
        broadcast((videoId) => ({
          type: "updateYouTube",
          videoId,
          patch: { title },
        })),
      setYouTubeDescription: (description: string) =>
        broadcast((videoId) => ({
          type: "updateYouTube",
          videoId,
          patch: { description },
        })),
      setYouTubePrivacyLevel: (
        privacyLevel: "PUBLIC" | "PRIVATE" | "UNLISTED",
      ) =>
        broadcast((videoId) => ({
          type: "updateYouTube",
          videoId,
          patch: { privacyLevel },
        })),
      addPlatformMention: (platformId: string, mention: string) =>
        broadcast((videoId) => ({
          type: "addPlatformMention",
          videoId,
          platformId,
          mention,
        })),
      removePlatformMention: (platformId: string, mention: string) =>
        broadcast((videoId) => ({
          type: "removePlatformMention",
          videoId,
          platformId,
          mention,
        })),
      addPlatformHashtag: (platformId: string, tag: string) =>
        broadcast((videoId) => ({
          type: "addPlatformHashtag",
          videoId,
          platformId,
          tag,
        })),
      removePlatformHashtag: (platformId: string, tag: string) =>
        broadcast((videoId) => ({
          type: "removePlatformHashtag",
          videoId,
          platformId,
          tag,
        })),
      setCollaboratorEnabled: (platformId: string, enabled: boolean) =>
        broadcast((videoId) => ({
          type: "setCollaboratorEnabled",
          videoId,
          platformId,
          enabled,
        })),
      setCollaboratorIdentifiers: (platformId: string, identifiers: string[]) =>
        broadcast((videoId) => ({
          type: "setCollaboratorIdentifiers",
          videoId,
          platformId,
          identifiers,
        })),
      scheduleFor,
      setPlatformEditorOpen,
      syncFromActive: () =>
        dispatch({ type: "syncFromActive", sourceVideoId: activeVideoId }),
      reset: (nextVideos: VideoShareVideo[]) => {
        dispatch({ type: "reset", videos: nextVideos });
        if (tiktokDefaults) {
          for (const video of nextVideos) {
            dispatch({
              type: "updateTikTokSettings",
              videoId: video.videoId,
              patch: tiktokDefaults,
            });
          }
        }
        resetEditorOpen();
      },
    },
    selectors: {
      isEditorOpen,
      buildSubmitVideos,
      statesSnapshot: () => states,
      allVideosHavePlatforms: () =>
        videos.length > 0 &&
        videos.every(
          (video) => (states[video.videoId]?.selectedPlatforms.length ?? 0) > 0,
        ),
    },
  };
}

export type VideoShareMultiState = ReturnType<typeof useVideoShareMultiState>;
export type VideoShareActiveState = VideoShareMultiState["activeState"];
export type VideoShareActions = VideoShareMultiState["actions"];
export type VideoShareSelectors = VideoShareMultiState["selectors"];
