export type ContentFormat = "post" | "reel" | "story";

export type ThirdPartyOwnershipType = "OWNER" | "SHARED";

export type TikTokPrivacyLevel =
  | "PUBLIC_TO_EVERYONE"
  | "MUTUAL_FOLLOW_FRIENDS"
  | "FOLLOWER_OF_CREATOR"
  | "SELF_ONLY";

export type TikTokCommercialContentType =
  "yourBrand" | "brandedContent" | "both";

export interface TikTokSettings {
  privacyLevel: TikTokPrivacyLevel | "";
  allowComment: boolean;
  allowDuet: boolean;
  allowStitch: boolean;
  commercialContentEnabled: boolean;
  commercialContentType: TikTokCommercialContentType | null;
}

export interface FacebookProfile {
  id: string;
  name?: string | null;
  avatar?: string | null;
  ownershipType?: ThirdPartyOwnershipType;
}

export interface TikTokRestrictions {
  allowedPrivacyLevels?: TikTokPrivacyLevel[];
  commentDisabled?: boolean;
  duetDisabled?: boolean;
  stitchDisabled?: boolean;
}

export interface TikTokCreatorCaps {
  accountId: string;
  handle: string;
  privacyOptions: TikTokPrivacyLevel[];
  maxDurationSec: number;
  commentDisabled: boolean;
  duetDisabled: boolean;
  stitchDisabled: boolean;
  isRateLimited: boolean;
}

export type TikTokSettingsMode = "shared" | "perAccount";
