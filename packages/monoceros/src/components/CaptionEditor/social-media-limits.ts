import type { ContentFormat } from "./types";

export const SOCIAL_MEDIA_LIMITS = {
  instagram: { captionLimit: 2200, hashtagsLimit: 30 },
  tiktok: { captionLimit: 2200 },
  youtube: { titleLimit: 100, descriptionLimit: 5000, tagsLimit: 500 },
  facebook: { captionLimit: 63206, titleLimit: 100 },
  linkedin: { postLimit: 3000 },
} as const;

export const INSTAGRAM_CHAR_LIMITS: Record<ContentFormat, number> = {
  post: SOCIAL_MEDIA_LIMITS.instagram.captionLimit,
  reel: SOCIAL_MEDIA_LIMITS.instagram.captionLimit,
  story: 0,
};

export const FACEBOOK_CHAR_LIMITS: Record<ContentFormat, number> = {
  post: SOCIAL_MEDIA_LIMITS.facebook.captionLimit,
  reel: SOCIAL_MEDIA_LIMITS.facebook.captionLimit,
  story: 0,
};

export function getHashtagsLimit(platform: string): number | null {
  if (platform.toLowerCase() === "instagram") {
    return SOCIAL_MEDIA_LIMITS.instagram.hashtagsLimit;
  }
  return null;
}
