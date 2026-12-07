import { z } from "zod";

import {
  BusinessUsageRightType,
  CampaignGoalType,
  CampaignParticipationType,
  CampaignPromotionType,
  CampaignVideoType,
  ContentDueByType,
  ContentOwnershipType,
  RewardPaymentType,
  SharingPersonaType,
  SplitMode,
  ThirdPartyPlatformType,
  UsageDurationType,
  VideoDurationType,
  VideoOrientationType,
  VideoQualityType,
} from "../enums";
import { MAX_INVITED_BRANDS } from "../money";

export const MIN_CASH_REWARD_CENTS = 5_000;
export const MAX_CAMPAIGN_CREATORS = 10;

const without = <T extends string, Excluded extends T>(
  source: Record<string, T>,
  excluded: Excluded,
) => Object.values(source).filter((value): value is Exclude<T, Excluded> => value !== excluded);

export const CAMPAIGN_GOALS = without(CampaignGoalType, CampaignGoalType.NONE);
export const PROMOTION_TYPES = [
  CampaignPromotionType.PHYSICAL_PRODUCT,
  CampaignPromotionType.ONLINE_SERVICE,
  CampaignPromotionType.IN_STORE_EXPERIENCE,
];
export const OWNERSHIP_TYPES = without(ContentOwnershipType, ContentOwnershipType.NONE);
export const USAGE_RIGHT_TYPES = without(BusinessUsageRightType, BusinessUsageRightType.NONE);
export const USAGE_DURATIONS = without(UsageDurationType, UsageDurationType.NONE);
export const SHARING_PLATFORMS = [
  ThirdPartyPlatformType.INSTAGRAM,
  ThirdPartyPlatformType.TIKTOK,
  ThirdPartyPlatformType.YOUTUBE,
  ThirdPartyPlatformType.FACEBOOK,
];
export const VIDEO_TYPES = without(CampaignVideoType, CampaignVideoType.NONE);
export const VIDEO_ORIENTATIONS = without(VideoOrientationType, VideoOrientationType.NONE);
export const VIDEO_DURATIONS = without(VideoDurationType, VideoDurationType.NONE);
export const VIDEO_QUALITIES = without(VideoQualityType, VideoQualityType.NONE);
export const CONTENT_DUE_BY = without(ContentDueByType, ContentDueByType.NONE);

export const WIZARD_STEPS = {
  BASICS: "basics",
  VIDEO_PREFERENCES: "videoPreferences",
  CREATOR_PREFERENCES: "creatorPreferences",
  INVITE_BRANDS: "inviteBrands",
  REWARDS: "rewards",
  PREVIEW: "preview",
} as const;
export type WizardStep = (typeof WIZARD_STEPS)[keyof typeof WIZARD_STEPS];

const cents = z.number().int().min(0).max(100_000_000);
const isoDate = z.iso.datetime({ offset: true });

// What the "I'm Promoting" modals collect. A draft may hold an empty URL; publishing checks it is there.
export const promotionDetailsSchema = z.object({
  productUrl: z.union([z.literal(""), z.url({ error: "Please enter a valid URL" }).max(2_000)]),
  productDescription: z.string().trim().max(500),
});
export type PromotionDetails = z.infer<typeof promotionDetailsSchema>;

// The modals themselves need a URL before they close, like merope's.
export const urlPromotionSchema = z.object({
  productUrl: z.url({ error: "Please enter a valid URL" }).max(2_000),
  productDescription: z.string().trim().max(500),
});

// Draft saves accept partly filled steps. Publishing checks everything with campaignMissingFields.
export const basicsStepSchema = z.object({
  isGrouped: z.boolean(),
  campaignGoalType: z.enum(CAMPAIGN_GOALS).nullable(),
  campaignPromotionType: z.enum(PROMOTION_TYPES).nullable(),
  promotionDetails: promotionDetailsSchema.nullable().default(null),
  niches: z.array(z.string().trim().min(1).max(60)).max(10),
  endedAt: isoDate.nullable(),
  description: z.string().max(5_000),
  contentOwnershipType: z.enum(OWNERSHIP_TYPES).nullable(),
  businessUsageRightTypes: z.array(z.enum(USAGE_RIGHT_TYPES)),
  usageDurationType: z.enum(USAGE_DURATIONS).nullable(),
  sharingPersonaType: z.enum([SharingPersonaType.BUSINESS, SharingPersonaType.CREATOR]).nullable(),
  sharingPlatforms: z.array(z.enum(SHARING_PLATFORMS)),
  brief: z.string().max(2_000),
});
export type BasicsStepInput = z.infer<typeof basicsStepSchema>;

export const videoPreferencesStepSchema = z.object({
  campaignVideoType: z.enum(VIDEO_TYPES).nullable(),
  videoOrientationType: z.enum(VIDEO_ORIENTATIONS).nullable(),
  videoDurationType: z.enum(VIDEO_DURATIONS).nullable(),
  videoQualityType: z.enum(VIDEO_QUALITIES).nullable(),
  script: z.string().max(5_000),
});
export type VideoPreferencesStepInput = z.infer<typeof videoPreferencesStepSchema>;

export const creatorPreferencesStepSchema = z.object({
  creatorUserIds: z.array(z.uuid()).max(MAX_CAMPAIGN_CREATORS),
});
export type CreatorPreferencesStepInput = z.infer<typeof creatorPreferencesStepSchema>;

const invitedBrandSchema = z.object({
  name: z.string().trim().min(2, "Enter the brand's name").max(120),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
});

// Brands come two ways: typed in by email, or picked from Veel's suggestions by id.
export const invitedBrandsStepSchema = z
  .object({
    brands: z
      .array(invitedBrandSchema)
      .refine(
        (brands) => new Set(brands.map((brand) => brand.email)).size === brands.length,
        "Each brand needs a different email",
      ),
    veelBrandIds: z.array(z.uuid()).default([]),
  })
  .refine((step) => step.brands.length + step.veelBrandIds.length <= MAX_INVITED_BRANDS, {
    message: `You can invite up to ${MAX_INVITED_BRANDS} brands`,
    path: ["brands"],
  });
export type InvitedBrandsStepInput = z.infer<typeof invitedBrandsStepSchema>;

// Another Veel brand the organizer could invite. No email: inviting goes through Veel by id.
export const brandSuggestionSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  location: z.string(),
});
export type BrandSuggestion = z.infer<typeof brandSuggestionSchema>;
export const brandSuggestionsResponseSchema = z.object({ brands: z.array(brandSuggestionSchema) });

export const rewardsStepSchema = z.object({
  paymentType: z.enum([RewardPaymentType.FIXED, RewardPaymentType.CUSTOM]),
  fixedRewardCents: cents,
  customRewardCents: z.record(z.uuid(), cents),
  splitMode: z.enum([SplitMode.EQUAL, SplitMode.CUSTOM]),
  organizerShareCents: cents,
});
export type RewardsStepInput = z.infer<typeof rewardsStepSchema>;

export const publishSchema = z.object({
  name: z.string().trim().min(2, "Enter campaign name").max(120),
  launchType: z.enum(["immediate", "scheduled"]),
  startDate: isoDate.nullable(),
  timezone: z.string().max(80).nullable(),
  contentDueBy: z.enum(CONTENT_DUE_BY),
  participationType: z.enum([CampaignParticipationType.OPEN, CampaignParticipationType.CLOSED]),
});
export type PublishInput = z.infer<typeof publishSchema>;

export const campaignCreatorSchema = z.object({
  creatorUserId: z.string(),
  displayName: z.string(),
  bio: z.string(),
  location: z.string(),
  followerRange: z.string(),
  niches: z.array(z.string()),
  platforms: z.array(z.string()),
  rating: z.number(),
  videoCount: z.number(),
  avatarUrl: z.string().nullable(),
  planType: z.string(),
  rewardCents: z.number(),
  status: z.string(),
});
export type CampaignCreatorView = z.infer<typeof campaignCreatorSchema>;

export const campaignBrandSchema = z.object({
  id: z.string(),
  role: z.string(),
  status: z.string(),
  name: z.string(),
  email: z.string().nullable(),
  shareCents: z.number(),
  brief: z.string(),
  suggestedBusinessId: z.string().nullable(),
  // FREE for an invited brand that hasn't made an account yet.
  planType: z.string(),
});
export type CampaignBrandView = z.infer<typeof campaignBrandSchema>;

export const campaignDetailSchema = z.object({
  id: z.string(),
  status: z.string(),
  campaignType: z.string(),
  name: z.string(),
  lastSavedStep: z.string().nullable(),
  publishedAt: z.string().nullable(),
  basics: basicsStepSchema.extend({ endedAt: z.string().nullable() }),
  videoPreferences: videoPreferencesStepSchema,
  creators: z.array(campaignCreatorSchema),
  brands: z.array(campaignBrandSchema),
  rewards: z.object({
    paymentType: z.string(),
    fixedRewardCents: z.number(),
    splitMode: z.string(),
    organizerShareCents: z.number(),
    totalFeeCents: z.number(),
    invitedBrandShareCents: z.number(),
  }),
  launch: z.object({
    launchType: z.string(),
    startDate: z.string().nullable(),
    timezone: z.string().nullable(),
    contentDueBy: z.string().nullable(),
    participationType: z.string(),
  }),
  missingFields: z.array(z.object({ step: z.enum(WIZARD_STEPS), label: z.string() })),
});
export type CampaignDetail = z.infer<typeof campaignDetailSchema>;

export const campaignResponseSchema = z.object({ campaign: campaignDetailSchema });

export const campaignSummarySchema = z.object({
  id: z.string(),
  name: z.string(),
  status: z.string(),
  campaignType: z.string(),
  isGrouped: z.boolean(),
  role: z.string(),
  totalFeeCents: z.number(),
  creatorCount: z.number(),
  brandCount: z.number(),
  videoCount: z.number(),
  creators: z.array(z.object({ name: z.string(), avatarUrl: z.string().nullable() })),
  startDate: z.string().nullable(),
  endedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type CampaignSummary = z.infer<typeof campaignSummarySchema>;

export const campaignListResponseSchema = z.object({ campaigns: z.array(campaignSummarySchema) });

// How the brand looking at the list sees each video: its own review decides the status.
export const CAMPAIGN_VIDEO_STATUSES = ["PENDING", "APPROVED", "REVISION", "REJECTED"] as const;
export type CampaignVideoStatus = (typeof CAMPAIGN_VIDEO_STATUSES)[number];

export const campaignVideoSchema = z.object({
  id: z.string(),
  creatorName: z.string(),
  creatorAvatarUrl: z.string().nullable(),
  fileName: z.string(),
  version: z.number(),
  status: z.enum(CAMPAIGN_VIDEO_STATUSES),
  submittedAt: z.string().nullable(),
  playbackUrl: z.string().nullable(),
});
export type CampaignVideoView = z.infer<typeof campaignVideoSchema>;

export const campaignVideoListResponseSchema = z.object({ videos: z.array(campaignVideoSchema) });

export const creatorDirectoryItemSchema = campaignCreatorSchema.omit({
  rewardCents: true,
  status: true,
});
export type CreatorDirectoryItem = z.infer<typeof creatorDirectoryItemSchema>;

export const creatorDirectoryResponseSchema = z.object({
  creators: z.array(creatorDirectoryItemSchema),
});

export const WIZARD_STEP_LABELS: Record<WizardStep, string> = {
  basics: "Campaign Basics",
  videoPreferences: "Video Preferences",
  creatorPreferences: "Creator Preferences",
  inviteBrands: "Invite Brands",
  rewards: "Rewards",
  preview: "Campaign Preview",
};

// Merope's UGC flow, with Invite Brands added before Rewards when the campaign is grouped.
export const wizardStepsFor = (isGrouped: boolean): WizardStep[] => [
  WIZARD_STEPS.BASICS,
  WIZARD_STEPS.VIDEO_PREFERENCES,
  WIZARD_STEPS.CREATOR_PREFERENCES,
  ...(isGrouped ? [WIZARD_STEPS.INVITE_BRANDS] : []),
  WIZARD_STEPS.REWARDS,
  WIZARD_STEPS.PREVIEW,
];

type MissingFieldsInput = {
  basics: {
    isGrouped: boolean;
    campaignGoalType: string | null;
    campaignPromotionType: string | null;
    promotionDetails: PromotionDetails | null;
    description: string;
    endedAt: string | null;
    contentOwnershipType: string | null;
    businessUsageRightTypes: string[];
    usageDurationType: string | null;
  };
  videoPreferences: {
    campaignVideoType: string | null;
    videoOrientationType: string | null;
    videoDurationType: string | null;
    videoQualityType: string | null;
    script: string;
  };
  creators: { rewardCents: number }[];
  brands: { role: string }[];
};

export type MissingField = { step: WizardStep; label: string };

// Same labels merope shows in its "missing fields" warning, plus the grouped-campaign checks.
export function campaignMissingFields(campaign: MissingFieldsInput): MissingField[] {
  const { basics, videoPreferences, creators, brands } = campaign;
  const missing: MissingField[] = [];
  const add = (step: WizardStep, label: string) => missing.push({ step, label });

  if (!basics.campaignGoalType) add(WIZARD_STEPS.BASICS, "Campaign Goal");
  if (!basics.campaignPromotionType) add(WIZARD_STEPS.BASICS, "Promotion Type");
  if (basics.campaignPromotionType === CampaignPromotionType.PHYSICAL_PRODUCT) {
    if (!basics.promotionDetails?.productDescription)
      add(WIZARD_STEPS.BASICS, "Physical Product Name");
    if (!basics.promotionDetails?.productUrl)
      add(WIZARD_STEPS.BASICS, "Physical Product Promotion URL");
  }
  if (
    basics.campaignPromotionType === CampaignPromotionType.ONLINE_SERVICE &&
    !basics.promotionDetails?.productUrl
  ) {
    add(WIZARD_STEPS.BASICS, "Online Service URL");
  }
  if (!basics.description.trim()) add(WIZARD_STEPS.BASICS, "Description");
  if (!basics.endedAt) add(WIZARD_STEPS.BASICS, "End Date");
  if (!basics.contentOwnershipType) add(WIZARD_STEPS.BASICS, "Content Usage Rights");
  if (basics.contentOwnershipType && basics.businessUsageRightTypes.length === 0) {
    add(WIZARD_STEPS.BASICS, "Business Usage Rights");
  }
  if (basics.contentOwnershipType && !basics.usageDurationType)
    add(WIZARD_STEPS.BASICS, "Usage Duration");

  if (!videoPreferences.campaignVideoType) add(WIZARD_STEPS.VIDEO_PREFERENCES, "Video 1: Type");
  if (!videoPreferences.videoOrientationType)
    add(WIZARD_STEPS.VIDEO_PREFERENCES, "Video 1: Orientation");
  if (!videoPreferences.videoDurationType) add(WIZARD_STEPS.VIDEO_PREFERENCES, "Video 1: Duration");
  if (!videoPreferences.script.trim()) add(WIZARD_STEPS.VIDEO_PREFERENCES, "Video 1: Script");
  if (!videoPreferences.videoQualityType) add(WIZARD_STEPS.VIDEO_PREFERENCES, "Video 1: Quality");

  if (creators.length === 0) add(WIZARD_STEPS.CREATOR_PREFERENCES, "Selected Creators");

  if (basics.isGrouped && brands.filter((brand) => brand.role === "PARTNER").length === 0) {
    add(WIZARD_STEPS.INVITE_BRANDS, "Invited Brands");
  }

  if (creators.some((creator) => creator.rewardCents < MIN_CASH_REWARD_CENTS)) {
    add(
      WIZARD_STEPS.REWARDS,
      `All creators must have a cash reward of at least ${MIN_CASH_REWARD_CENTS / 100}`,
    );
  }

  return missing;
}
