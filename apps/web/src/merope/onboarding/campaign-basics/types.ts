import type {
  BusinessUsageRightType as GqlBusinessUsageRightType,
  CampaignGoalType as GqlCampaignGoalType,
  CampaignPromotionType as GqlCampaignPromotionType,
  ContentOwnershipType as GqlContentOwnershipType,
  PartnershipDurationType as GqlPartnershipDurationType,
  UsageDurationType as GqlUsageDurationType,
} from "@/gql/enums";

// Merope derives these from its GraphQL types. This app has no GraphQL, so they come from the shared enums.
export type CampaignGoalType = Exclude<GqlCampaignGoalType, "NONE">;
export type PromotionType = Exclude<GqlCampaignPromotionType, "NONE">;
export type PartnershipDurationType = Exclude<GqlPartnershipDurationType, "NONE">;
export type OwnershipType = GqlContentOwnershipType;
export type UsageDurationType = GqlUsageDurationType;
export type BusinessUsageRightType = GqlBusinessUsageRightType;

export type UsageRight = {
  id?: string | null;
  contentOwnershipType?: OwnershipType | null;
  businessUsageRightType?: BusinessUsageRightType | null;
  businessUsageRightTypes: BusinessUsageRightType[];
  usageDurationType?: UsageDurationType | null;
};

type TitleAndDescription = { title: string; description: string };

export type PromotionTypeMapping = Record<PromotionType, TitleAndDescription>;
export type CampaignGoalMapping = Record<GqlCampaignGoalType, TitleAndDescription>;
export type PartnershipDurationMapping = Record<PartnershipDurationType, TitleAndDescription>;
