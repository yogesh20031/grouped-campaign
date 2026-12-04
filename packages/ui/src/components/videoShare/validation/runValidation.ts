import type {
  VideoShareCollaboratorMode,
  VideoShareFlow,
  VideoShareState,
} from "../types";
import type { TikTokValidationContext } from "./tiktokValidation";
import type { FieldDescriptor, FieldError } from "./types";
import { getDynamicFields, STATIC_FIELDS } from "./fields";
import { validateTikTokFields } from "./tiktokValidation";

export type { TikTokValidationContext } from "./tiktokValidation";

export type VideoShareValidationOptions = {
  flow?: VideoShareFlow;
  collaboratorMode?: VideoShareCollaboratorMode;
  tiktokContext?: TikTokValidationContext;
};

const REQUEST_CREATOR_SKIP_FIELDS = new Set([
  "instagram.linkIds",
  "facebook.profileIds",
  "tiktok.linkIds",
  "youtube.linkIds",
  "tiktok.privacyLevel",
  "tiktok.commercialContentType",
]);

const COLLABORATOR_IDENTIFIER_FIELDS = new Set([
  "instagram.collaboratorIdentifiers",
  "facebook.collaboratorIdentifiers",
]);

function checkField(
  state: VideoShareState,
  descriptor: FieldDescriptor,
): string | null {
  const gate =
    descriptor.when ??
    ((s: VideoShareState) =>
      s.selectedPlatforms.includes(descriptor.platformId));
  if (!gate(state)) return null;
  const result = descriptor.schema.safeParse(descriptor.select(state));
  return result.success ? null : (result.error.issues[0]?.message ?? null);
}

export function validateVideoShareStates(
  states: Record<string, VideoShareState>,
  options?: VideoShareValidationOptions,
): FieldError[] {
  const flow = options?.flow ?? "share";
  const collaboratorMode = options?.collaboratorMode;
  const skipCollaboratorIdentifiers =
    collaboratorMode === undefined || collaboratorMode === "toggle";
  const tiktokContext = options?.tiktokContext;
  const isRequestCreator = flow === "request-creator";
  const errors: FieldError[] = [];

  for (const [videoId, state] of Object.entries(states)) {
    for (const [key, descriptor] of Object.entries(STATIC_FIELDS)) {
      if (isRequestCreator && REQUEST_CREATOR_SKIP_FIELDS.has(key)) {
        continue;
      }
      if (
        skipCollaboratorIdentifiers &&
        COLLABORATOR_IDENTIFIER_FIELDS.has(key)
      ) {
        continue;
      }
      if (
        key === "tiktok.privacyLevel" &&
        Object.keys(state.tiktok.perAccountSettings).length > 0
      ) {
        continue;
      }
      if (
        key === "tiktok.commercialContentType" &&
        Object.keys(state.tiktok.perAccountSettings).length > 0
      ) {
        continue;
      }
      const message = checkField(state, descriptor);
      if (message) {
        errors.push({
          videoId,
          platformId: descriptor.platformId,
          fieldKey: key,
          message,
        });
      }
    }

    for (const { key, descriptor } of getDynamicFields(state)) {
      const message = checkField(state, descriptor);
      if (message) {
        errors.push({
          videoId,
          platformId: descriptor.platformId,
          fieldKey: key,
          message,
        });
      }
    }

    if (!isRequestCreator) {
      errors.push(...validateTikTokFields(videoId, state, tiktokContext));
    }
  }

  return errors;
}
