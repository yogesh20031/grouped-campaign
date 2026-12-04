import type {
  ContentFormat,
  ScheduleType,
  ThirdPartyOwnershipType,
  TikTokSettings,
  TikTokSettingsMode,
} from "../CaptionEditor";

export interface PlatformAccount {
  linkId: string;
  userName?: string | null;
  avatarUrl?: string | null;
  ownershipType?: ThirdPartyOwnershipType;
}

export interface VideoShareInstagramState {
  contentFormat: ContentFormat[];
  caption: string;
  shareAsPost: boolean;
  linkIds: string[];
}

export interface VideoShareFacebookState {
  contentFormat: ContentFormat[];
  caption: string;
  title: string;
  profileIds: string[];
}

export interface VideoShareTikTokState {
  caption: string;
  settings: TikTokSettings;
  linkIds: string[];
  settingsMode: TikTokSettingsMode;
  perAccountSettings: Record<string, TikTokSettings>;
}

export interface VideoShareYouTubeState {
  title: string;
  description: string;
  privacyLevel: "PUBLIC" | "PRIVATE" | "UNLISTED";
  linkIds: string[];
}

export type VideoShareCollaboratorMode = "toggle" | "accounts" | "handle";

export const COLLABORATOR_PLATFORMS = ["INSTAGRAM"] as const;

export interface VideoShareCollaboratorAccount {
  identifier: string;
  label: string;
  avatarUrl?: string | null;
  ownershipType?: ThirdPartyOwnershipType;
}

export interface VideoShareCollaboratorState {
  enabled: boolean;
  identifiers: string[];
}

export function normalizeCollaboratorIdentifier(raw: string): string {
  return raw.trim().replace(/^@+/, "");
}

export function normalizeCollaboratorIdentifiers(raw: string[]): string[] {
  return raw
    .map(normalizeCollaboratorIdentifier)
    .filter((identifier) => identifier.length > 0);
}

interface VideoShareCollaboratorConfigBase {
  platforms?: readonly string[];
}

export type VideoShareCollaboratorConfig =
  | (VideoShareCollaboratorConfigBase & { mode: "toggle" })
  | (VideoShareCollaboratorConfigBase & {
      mode: "accounts";
      accounts: Record<string, VideoShareCollaboratorAccount[]>;
      onRequestConnect?: (platformId: string) => void;
    })
  | (VideoShareCollaboratorConfigBase & {
      mode: "handle";
      defaultIdentifier?: (platformId: string) => string | undefined;
    });

export interface VideoShareScheduleEntry {
  type: ScheduleType;
  dateTime: string | null;
  timezone?: string;
}

export interface VideoShareState {
  selectedPlatforms: string[];
  instagram: VideoShareInstagramState;
  facebook: VideoShareFacebookState;
  tiktok: VideoShareTikTokState;
  youtube: VideoShareYouTubeState;
  schedule: Record<string, VideoShareScheduleEntry>;
  /** Per-platform business @mentions for request-creator flow (stored without @). */
  platformMentions: Record<string, string[]>;
  /** Per-platform campaign #hashtags for request-creator flow (stored without #). */
  platformHashtags: Record<string, string[]>;
  collaborators: Record<string, VideoShareCollaboratorState>;
}

export type VideoShareFlow = "share" | "request-creator";

export type VideoShareContentKind = "video" | "image";

export interface VideoShareVideo {
  videoId: string;
  kind?: VideoShareContentKind;
  thumbnailUrl?: string | null;
  durationSec?: number | null;
  initialState?: Partial<VideoShareState>;
}

export interface VideoShareSubmitVideo {
  videoId: string;
  kind: VideoShareContentKind;
  state: VideoShareState;
}

export interface AiCaptionContext {
  videoId: string;
  contentFormat?: ContentFormat[];
  shareAsPost?: boolean;
  /** Current Facebook caption — used as AI description hint in campaign context. */
  facebookCaption?: string;
}

export interface AiCaptionPatch {
  caption?: string;
  title?: string;
  description?: string;
}

export interface VideoShareAiCaption {
  generate: (
    platformId: string,
    context: AiCaptionContext,
    signal?: AbortSignal,
  ) => AsyncIterable<AiCaptionPatch>;
  onError?: (error: unknown) => void;
}

export const DEFAULT_VIDEO_SHARE_STATE: VideoShareState = {
  selectedPlatforms: [],
  instagram: {
    contentFormat: ["reel"],
    caption: "",
    shareAsPost: false,
    linkIds: [],
  },
  facebook: {
    contentFormat: ["reel"],
    caption: "",
    title: "",
    profileIds: [],
  },
  tiktok: {
    caption: "",
    settings: {
      privacyLevel: "",
      allowComment: false,
      allowDuet: false,
      allowStitch: false,
      commercialContentEnabled: false,
      commercialContentType: null,
    },
    linkIds: [],
    settingsMode: "perAccount",
    perAccountSettings: {},
  },
  youtube: {
    title: "",
    description: "",
    privacyLevel: "PUBLIC",
    linkIds: [],
  },
  schedule: {},
  platformMentions: {},
  platformHashtags: {},
  collaborators: {},
};

const IMAGE_VIDEO_SHARE_STATE: VideoShareState = {
  ...DEFAULT_VIDEO_SHARE_STATE,
  instagram: {
    ...DEFAULT_VIDEO_SHARE_STATE.instagram,
    contentFormat: ["post"],
  },
  facebook: {
    ...DEFAULT_VIDEO_SHARE_STATE.facebook,
    contentFormat: ["post"],
  },
};

export function mergeVideoShareState(
  initial?: Partial<VideoShareState>,
  kind: VideoShareContentKind = "video",
): VideoShareState {
  const base =
    kind === "image" ? IMAGE_VIDEO_SHARE_STATE : DEFAULT_VIDEO_SHARE_STATE;
  if (!initial) return base;
  return {
    selectedPlatforms: initial.selectedPlatforms ?? base.selectedPlatforms,
    instagram: {
      ...base.instagram,
      ...initial.instagram,
    },
    facebook: {
      ...base.facebook,
      ...initial.facebook,
    },
    tiktok: {
      caption: initial.tiktok?.caption ?? base.tiktok.caption,
      linkIds: initial.tiktok?.linkIds ?? base.tiktok.linkIds,
      settingsMode: initial.tiktok?.settingsMode ?? base.tiktok.settingsMode,
      perAccountSettings:
        initial.tiktok?.perAccountSettings ?? base.tiktok.perAccountSettings,
      settings: {
        ...base.tiktok.settings,
        ...initial.tiktok?.settings,
      },
    },
    youtube: {
      ...base.youtube,
      ...initial.youtube,
    },
    schedule: initial.schedule ?? base.schedule,
    platformMentions: initial.platformMentions ?? base.platformMentions,
    platformHashtags: initial.platformHashtags ?? base.platformHashtags,
    collaborators: initial.collaborators ?? base.collaborators,
  };
}
