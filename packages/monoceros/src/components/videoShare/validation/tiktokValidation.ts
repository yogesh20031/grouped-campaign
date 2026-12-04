import type { TikTokCreatorCaps } from "../../CaptionEditor";
import type { VideoShareState } from "../types";
import type { FieldError } from "./types";
import { isPrivateOrFriendsPrivacy } from "../../CaptionEditor/tiktokCapabilities";

export type TikTokValidationContext = {
  capsByAccountId: Record<string, TikTokCreatorCaps>;
  videoDurations: Record<string, number | null | undefined>;
};

function isBrandedContent(settings: VideoShareState["tiktok"]["settings"]) {
  return (
    settings.commercialContentEnabled &&
    (settings.commercialContentType === "brandedContent" ||
      settings.commercialContentType === "both")
  );
}

export function validateTikTokFields(
  videoId: string,
  state: VideoShareState,
  context?: TikTokValidationContext,
): FieldError[] {
  if (!state.selectedPlatforms.includes("TIKTOK")) return [];
  if (!context) return [];

  const errors: FieldError[] = [];
  const { capsByAccountId, videoDurations } = context;
  const { linkIds, settings, perAccountSettings } = state.tiktok;
  const selectedCaps = linkIds
    .map((id) => capsByAccountId[id])
    .filter((cap): cap is TikTokCreatorCaps => cap != null);

  const rateLimited = selectedCaps.filter((c) => c.isRateLimited);
  if (rateLimited.length > 0) {
    errors.push({
      videoId,
      platformId: "TIKTOK",
      fieldKey: "tiktok.rateLimit",
      message: `${rateLimited.map((c) => c.handle).join(", ")} cannot post while rate-limited`,
    });
  }

  const duration = videoDurations[videoId];
  if (duration != null && selectedCaps.length > 0) {
    for (const cap of selectedCaps) {
      if (duration > cap.maxDurationSec) {
        errors.push({
          videoId,
          platformId: "TIKTOK",
          fieldKey: "tiktok.duration",
          message: `Video exceeds ${cap.maxDurationSec}s limit for @${cap.handle}`,
        });
        break;
      }
    }
  }

  for (const linkId of linkIds) {
    const accountSettings = perAccountSettings[linkId] ?? settings;
    if (
      isBrandedContent(accountSettings) &&
      isPrivateOrFriendsPrivacy(accountSettings.privacyLevel)
    ) {
      errors.push({
        videoId,
        platformId: "TIKTOK",
        fieldKey: `tiktok.perAccount.${linkId}.privacyLevel`,
        message:
          "Branded content cannot use private or friends-only visibility",
      });
    }
    if (!accountSettings.privacyLevel) {
      errors.push({
        videoId,
        platformId: "TIKTOK",
        fieldKey: `tiktok.perAccount.${linkId}.privacyLevel`,
        message: "Select who can view this video",
      });
    }
  }

  return errors;
}
