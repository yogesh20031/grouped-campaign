// Names and values match Veel's campaign enums, so screens copied from merope keep working.

export const CampaignType = {
  INFLUENCER: "INFLUENCER",
  LIVE: "LIVE",
  NONE: "NONE",
  PARTNERSHIP_PROGRAM: "PARTNERSHIP_PROGRAM",
  PAY_TO_CREATOR: "PAY_TO_CREATOR",
  PERFORMANCE_ANALYTICS: "PERFORMANCE_ANALYTICS",
  UGC: "UGC",
  VIDEO_REQUEST: "VIDEO_REQUEST",
} as const;
export type CampaignType = (typeof CampaignType)[keyof typeof CampaignType];

// The campaign lifecycle stored in our database (merope's CampaignStatusType has no DRAFT).
export const CampaignStatus = {
  DRAFT: "DRAFT",
  SCHEDULED: "SCHEDULED",
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  EXPIRED: "EXPIRED",
  INACTIVE: "INACTIVE",
} as const;
export type CampaignStatus = (typeof CampaignStatus)[keyof typeof CampaignStatus];

export const CampaignStatusType = {
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  EXPIRED: "EXPIRED",
  INACTIVE: "INACTIVE",
  NONE: "NONE",
  PAUSED: "PAUSED",
  SCHEDULED: "SCHEDULED",
} as const;
export type CampaignStatusType = (typeof CampaignStatusType)[keyof typeof CampaignStatusType];

export const CampaignGoalType = {
  AUTHENTIC_CONTENT: "AUTHENTIC_CONTENT",
  BUILDING_ENGAGEMENT: "BUILDING_ENGAGEMENT",
  BUSINESS_AWARENESS: "BUSINESS_AWARENESS",
  NONE: "NONE",
} as const;
export type CampaignGoalType = (typeof CampaignGoalType)[keyof typeof CampaignGoalType];

export const CampaignPromotionType = {
  EVENT: "EVENT",
  GENERAL_OR_BRAND: "GENERAL_OR_BRAND",
  IN_STORE_EXPERIENCE: "IN_STORE_EXPERIENCE",
  NONE: "NONE",
  OFFER_OR_PROMOTION: "OFFER_OR_PROMOTION",
  ONLINE_SERVICE: "ONLINE_SERVICE",
  PHYSICAL_PRODUCT: "PHYSICAL_PRODUCT",
} as const;
export type CampaignPromotionType = (typeof CampaignPromotionType)[keyof typeof CampaignPromotionType];

export const CampaignVideoType = {
  BEFORE_AFTER: "BEFORE_AFTER",
  INFORMATION: "INFORMATION",
  LIFESTYLE: "LIFESTYLE",
  NONE: "NONE",
  PRODUCT_DEMO: "PRODUCT_DEMO",
  RECIPES: "RECIPES",
  REVIEWS: "REVIEWS",
  TESTIMONIALS: "TESTIMONIALS",
  TUTORIALS: "TUTORIALS",
  UNBOXING: "UNBOXING",
} as const;
export type CampaignVideoType = (typeof CampaignVideoType)[keyof typeof CampaignVideoType];

export const VideoOrientationType = {
  LANDSCAPE: "LANDSCAPE",
  NONE: "NONE",
  PORTRAIT: "PORTRAIT",
  SQUARE: "SQUARE",
} as const;
export type VideoOrientationType = (typeof VideoOrientationType)[keyof typeof VideoOrientationType];

export const VideoDurationType = {
  NONE: "NONE",
  TIME_1_TO_5_MINUTES: "TIME_1_TO_5_MINUTES",
  TIME_15_SECONDS: "TIME_15_SECONDS",
  TIME_30_SECONDS: "TIME_30_SECONDS",
  TIME_60_SECONDS: "TIME_60_SECONDS",
  TIME_GREATER_THAN_5_MINUTES: "TIME_GREATER_THAN_5_MINUTES",
} as const;
export type VideoDurationType = (typeof VideoDurationType)[keyof typeof VideoDurationType];

export const VideoQualityType = {
  FULL_HD_1080P: "FULL_HD_1080P",
  HD_720P: "HD_720P",
  NONE: "NONE",
  QHD_2K: "QHD_2K",
  UHD_4K: "UHD_4K",
} as const;
export type VideoQualityType = (typeof VideoQualityType)[keyof typeof VideoQualityType];

export const ContentOwnershipType = {
  BUSINESS_OWNED: "BUSINESS_OWNED",
  CREATOR_OWNED: "CREATOR_OWNED",
  JOINT_OWNERSHIP: "JOINT_OWNERSHIP",
  NONE: "NONE",
} as const;
export type ContentOwnershipType = (typeof ContentOwnershipType)[keyof typeof ContentOwnershipType];

export const BusinessUsageRightType = {
  NONE: "NONE",
  ORGANIC_POSTS: "ORGANIC_POSTS",
  PAID_ADVERTISING: "PAID_ADVERTISING",
  WEBSITE_MARKETING: "WEBSITE_MARKETING",
} as const;
export type BusinessUsageRightType = (typeof BusinessUsageRightType)[keyof typeof BusinessUsageRightType];

export const UsageDurationType = {
  NONE: "NONE",
  ONE_YEAR: "ONE_YEAR",
  PERPETUAL: "PERPETUAL",
  SIX_MONTHS: "SIX_MONTHS",
  THIRTY_DAYS: "THIRTY_DAYS",
  THREE_MONTHS: "THREE_MONTHS",
} as const;
export type UsageDurationType = (typeof UsageDurationType)[keyof typeof UsageDurationType];

export const SharingPersonaType = {
  BUSINESS: "BUSINESS",
  CREATOR: "CREATOR",
} as const;
export type SharingPersonaType = (typeof SharingPersonaType)[keyof typeof SharingPersonaType];

export const CampaignParticipationType = {
  CLOSED: "CLOSED",
  OPEN: "OPEN",
} as const;
export type CampaignParticipationType = (typeof CampaignParticipationType)[keyof typeof CampaignParticipationType];

export const CampaignMatchingModeType = {
  AUTOMATIC: "AUTOMATIC",
  MANUAL: "MANUAL",
  NONE: "NONE",
  VEEL_CSM: "VEEL_CSM",
} as const;
export type CampaignMatchingModeType = (typeof CampaignMatchingModeType)[keyof typeof CampaignMatchingModeType];

export const ContentDueByType = {
  FIVE_DAYS_AFTER_JOINING: "FIVE_DAYS_AFTER_JOINING",
  FORTY_EIGHT_HOURS_AFTER_JOINING: "FORTY_EIGHT_HOURS_AFTER_JOINING",
  FOUR_DAYS_AFTER_JOINING: "FOUR_DAYS_AFTER_JOINING",
  NONE: "NONE",
  SEVEN_DAYS_AFTER_JOINING: "SEVEN_DAYS_AFTER_JOINING",
  SIX_DAYS_AFTER_JOINING: "SIX_DAYS_AFTER_JOINING",
  THREE_DAYS_AFTER_JOINING: "THREE_DAYS_AFTER_JOINING",
  TWENTY_FOUR_HOURS_AFTER_JOINING: "TWENTY_FOUR_HOURS_AFTER_JOINING",
} as const;
export type ContentDueByType = (typeof ContentDueByType)[keyof typeof ContentDueByType];

export const BusinessVideoActionType = {
  ACCEPTED: "ACCEPTED",
  NONE: "NONE",
  PAYMENT_APPROVED: "PAYMENT_APPROVED",
  PAYMENT_COMPLETED: "PAYMENT_COMPLETED",
  PENDING: "PENDING",
  REJECT: "REJECT",
  REVISION: "REVISION",
  SHARING_REQUESTED: "SHARING_REQUESTED",
} as const;
export type BusinessVideoActionType = (typeof BusinessVideoActionType)[keyof typeof BusinessVideoActionType];

export const EnterpriseActionType = {
  ACCEPTED: "ACCEPTED",
  NONE: "NONE",
  PAYMENT_APPROVED: "PAYMENT_APPROVED",
  PAYMENT_COMPLETED: "PAYMENT_COMPLETED",
  PENDING: "PENDING",
  REJECT: "REJECT",
  REVISION: "REVISION",
  SHARING_REQUESTED: "SHARING_REQUESTED",
} as const;
export type EnterpriseActionType = (typeof EnterpriseActionType)[keyof typeof EnterpriseActionType];

export const ThirdPartyPlatformType = {
  APPLE: "APPLE",
  FACEBOOK: "FACEBOOK",
  GOOGLE: "GOOGLE",
  INSTAGRAM: "INSTAGRAM",
  LINKED_IN: "LINKED_IN",
  TIKTOK: "TIKTOK",
  YOUTUBE: "YOUTUBE",
} as const;
export type ThirdPartyPlatformType = (typeof ThirdPartyPlatformType)[keyof typeof ThirdPartyPlatformType];

export const CampaignUserStatusType = {
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  DECLINED: "DECLINED",
  EXPIRED: "EXPIRED",
  IN_PROGRESS: "IN_PROGRESS",
  NEW: "NEW",
  NONE: "NONE",
  PARTIAL: "PARTIAL",
  REJECTED: "REJECTED",
} as const;
export type CampaignUserStatusType = (typeof CampaignUserStatusType)[keyof typeof CampaignUserStatusType];

export const PartnershipDurationType = {
  ANNUAL: "ANNUAL",
  MONTHLY: "MONTHLY",
  QUARTERLY: "QUARTERLY",
  SEMI_ANNUAL: "SEMI_ANNUAL",
} as const;
export type PartnershipDurationType = (typeof PartnershipDurationType)[keyof typeof PartnershipDurationType];

export const DeliveryFrequencyType = {
  BI_WEEKLY: "BI_WEEKLY",
  MONTHLY: "MONTHLY",
  NONE: "NONE",
  QUARTERLY: "QUARTERLY",
  WEEKLY: "WEEKLY",
} as const;
export type DeliveryFrequencyType = (typeof DeliveryFrequencyType)[keyof typeof DeliveryFrequencyType];

// Added for this project.

export const UserRole = { BUSINESS: "BUSINESS", CREATOR: "CREATOR" } as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const BusinessPlanType = { FREE: "FREE", STARTER: "STARTER", PRO: "PRO" } as const;
export type BusinessPlanType = (typeof BusinessPlanType)[keyof typeof BusinessPlanType];

export const CreatorPlanType = { FREE: "FREE", PRO: "PRO" } as const;
export type CreatorPlanType = (typeof CreatorPlanType)[keyof typeof CreatorPlanType];

export const CampaignDraftStatus = "DRAFT";

export const CampaignBrandRole = { ORGANIZER: "ORGANIZER", PARTNER: "PARTNER" } as const;
export type CampaignBrandRole = (typeof CampaignBrandRole)[keyof typeof CampaignBrandRole];

export const CampaignBrandStatus = {
  INVITED: "INVITED",
  ACCEPTED: "ACCEPTED",
  DECLINED: "DECLINED",
  EXPIRED: "EXPIRED",
  REPLACED: "REPLACED",
  COVERED: "COVERED",
} as const;
export type CampaignBrandStatus = (typeof CampaignBrandStatus)[keyof typeof CampaignBrandStatus];

export const RewardPaymentType = { FIXED: "Fixed", CUSTOM: "Custom" } as const;
export type RewardPaymentType = (typeof RewardPaymentType)[keyof typeof RewardPaymentType];

export const SplitMode = { EQUAL: "EQUAL", CUSTOM: "CUSTOM" } as const;
export type SplitMode = (typeof SplitMode)[keyof typeof SplitMode];

export const PaymentStatus = {
  PENDING: "PENDING",
  SUCCEEDED: "SUCCEEDED",
  FAILED: "FAILED",
  REFUNDED: "REFUNDED",
} as const;
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];
