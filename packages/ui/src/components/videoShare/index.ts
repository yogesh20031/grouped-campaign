export * from "./VideoShare";
export type { VideoShareHandle } from "./VideoShare";
export { resolveShareGrouping } from "./resolveShareGrouping";
export type { ShareGrouping } from "./resolveShareGrouping";
export {
  COLLABORATOR_PLATFORMS,
  DEFAULT_VIDEO_SHARE_STATE,
  mergeVideoShareState,
  normalizeCollaboratorIdentifier,
  normalizeCollaboratorIdentifiers,
} from "./types";
export type {
  AiCaptionContext,
  AiCaptionPatch,
  VideoShareAiCaption,
  VideoShareCollaboratorAccount,
  VideoShareCollaboratorConfig,
  VideoShareCollaboratorMode,
  VideoShareCollaboratorState,
  VideoShareFlow,
  PlatformAccount,
} from "./types";
export type {
  PlatformPreviewData,
  VideoSharePreviewProfile,
} from "./VideoSharePreview";
