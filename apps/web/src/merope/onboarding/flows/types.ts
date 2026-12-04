import type {
  CampaignGoalType,
  CampaignPromotionType,
  CampaignVideoType,
  DeliveryFrequencyType,
  PartnershipDurationType,
  VideoDurationType,
  VideoOrientationType,
  VideoQualityType,
} from "@/gql/enums";

import type { LucideIcon } from "lucide-react";

import type { UsageRight } from "../campaign-basics/types";

// The parts of merope's onboarding form data that the copied step views read and write.
export type BasicsData = {
  campaignGoalType?: CampaignGoalType | null;
  campaignPromotionType?: CampaignPromotionType | null;
  partnershipDurationType?: PartnershipDurationType | null;
  description?: string | null;
  endedAt?: string | null;
  usageRight?: UsageRight | null;
};

export type VideoRequirementData = {
  campaignVideoType?: CampaignVideoType | null;
  videoOrientationType?: VideoOrientationType | null;
  videoDurationType?: VideoDurationType | null;
  videoQualityType?: VideoQualityType | null;
  deliveryFrequencyType?: DeliveryFrequencyType | null;
  script?: string | null;
};

export type StepDefinition = {
  id: string;
  path: string;
  label: string;
  icon?: LucideIcon;
};
