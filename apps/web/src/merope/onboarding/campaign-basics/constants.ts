import {
  BusinessUsageRightType as GqlBusinessUsageRightType,
  CampaignGoalType as GqlCampaignGoalType,
  CampaignPromotionType as GqlCampaignPromotionType,
  ContentOwnershipType as GqlContentOwnershipType,
  PartnershipDurationType as GqlPartnershipDurationType,
  UsageDurationType as GqlUsageDurationType,
} from "@/gql/enums";
import {
  Calendar,
  CalendarDays,
  Copyright,
  FileText,
  LucideIcon,
  MapPin,
  Megaphone,
  Package,
  Smartphone,
  Target,
  Users,
} from "lucide-react";

import {
  BusinessUsageRightType,
  CampaignGoalMapping,
  CampaignGoalType,
  OwnershipType,
  PartnershipDurationMapping,
  PartnershipDurationType,
  PromotionType,
  PromotionTypeMapping,
  UsageDurationType,
} from "./types";

export const OWNERSHIP_OPTIONS: {
  value: OwnershipType;
  title: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    value: GqlContentOwnershipType.CREATOR_OWNED,
    title: "Creator-Owned",
    description: "Creator retains ownership, business gets usage license.",
    icon: Users,
  },
  {
    value: GqlContentOwnershipType.BUSINESS_OWNED,
    title: "Business-Owned",
    description: "Business owns full rights to the content usage.",
    icon: Copyright,
  },
  {
    value: GqlContentOwnershipType.JOINT_OWNERSHIP,
    title: "Joint Ownership",
    description:
      "Shared Rights to use content independently, offering equal creative freedom.",
    icon: FileText,
  },
];

export const USAGE_RIGHTS_OPTIONS: {
  id: BusinessUsageRightType;
  label: string;
}[] = [
  {
    id: GqlBusinessUsageRightType.ORGANIC_POSTS,
    label: "Organic Social Posts",
  },
  {
    id: GqlBusinessUsageRightType.WEBSITE_MARKETING,
    label: "Website & Marketing",
  },
  {
    id: GqlBusinessUsageRightType.PAID_ADVERTISING,
    label: "Paid Ads",
  },
] as const;

export const PAID_ADS_HINT =
  "You can run paid ads as Meta Partnership Ads right from Veel.";

export const DURATION_OPTIONS: {
  value: UsageDurationType;
  label: string;
}[] = [
  { value: GqlUsageDurationType.THIRTY_DAYS, label: "30 days" },
  { value: GqlUsageDurationType.THREE_MONTHS, label: "3 months" },
  { value: GqlUsageDurationType.SIX_MONTHS, label: "6 months" },
  { value: GqlUsageDurationType.ONE_YEAR, label: "1 year" },
  { value: GqlUsageDurationType.PERPETUAL, label: "Perpetual" },
];

export const campaignProductMapping: Partial<PromotionTypeMapping> = {
  [GqlCampaignPromotionType.PHYSICAL_PRODUCT]: {
    title: "Physical Product",
    description: "Add product URL for AI to analyze visuals.",
  },
  [GqlCampaignPromotionType.ONLINE_SERVICE]: {
    title: "Online Service",
    description: "Promote your app and drive traffic",
  },
  [GqlCampaignPromotionType.IN_STORE_EXPERIENCE]: {
    title: "In-Store Experience",
    description: "Invite creators and schedule visits.",
  },
} as const;

export const productIconMap: Partial<Record<PromotionType, LucideIcon>> = {
  [GqlCampaignPromotionType.PHYSICAL_PRODUCT]: Package,
  [GqlCampaignPromotionType.ONLINE_SERVICE]: Smartphone,
  [GqlCampaignPromotionType.IN_STORE_EXPERIENCE]: MapPin,
};

export const campaignGoalMapping: CampaignGoalMapping = {
  [GqlCampaignGoalType.BUSINESS_AWARENESS]: {
    title: "Brand Awareness",
    description: "Increase visibility and reach new audiences",
  },
  [GqlCampaignGoalType.BUILDING_ENGAGEMENT]: {
    title: "Building Engagement",
    description: "Spark conversations and build loyal followers",
  },
  [GqlCampaignGoalType.AUTHENTIC_CONTENT]: {
    title: "Authentic Content",
    description: "Create genuine, user-generated content that resonates",
  },
  [GqlCampaignGoalType.NONE]: {
    title: "None",
    description: "No goal",
  },
} as const;

export const goalIconMap: Record<CampaignGoalType, LucideIcon> = {
  [GqlCampaignGoalType.BUSINESS_AWARENESS]: Megaphone,
  [GqlCampaignGoalType.BUILDING_ENGAGEMENT]: Users,
  [GqlCampaignGoalType.AUTHENTIC_CONTENT]: Target,
};

export const goals: CampaignGoalType[] = [
  GqlCampaignGoalType.BUSINESS_AWARENESS,
  GqlCampaignGoalType.BUILDING_ENGAGEMENT,
  GqlCampaignGoalType.AUTHENTIC_CONTENT,
];

export const partnershipDurationMapping: PartnershipDurationMapping = {
  [GqlPartnershipDurationType.ANNUAL]: {
    title: "Annual",
    description: "12-month partnership duration",
  },
  [GqlPartnershipDurationType.MONTHLY]: {
    title: "Monthly",
    description: "1-month partnership duration",
  },
  [GqlPartnershipDurationType.QUARTERLY]: {
    title: "Quarterly",
    description: "3-month partnership duration",
  },
  [GqlPartnershipDurationType.SEMI_ANNUAL]: {
    title: "Semi-Annual",
    description: "6-month partnership duration",
  },
} as const;

export const durationIconMap: Record<PartnershipDurationType, LucideIcon> = {
  [GqlPartnershipDurationType.ANNUAL]: CalendarDays,
  [GqlPartnershipDurationType.MONTHLY]: Calendar,
  [GqlPartnershipDurationType.QUARTERLY]: Calendar,
  [GqlPartnershipDurationType.SEMI_ANNUAL]: CalendarDays,
};

export const partnershipDurations: PartnershipDurationType[] = [
  GqlPartnershipDurationType.MONTHLY,
  GqlPartnershipDurationType.QUARTERLY,
  GqlPartnershipDurationType.SEMI_ANNUAL,
  GqlPartnershipDurationType.ANNUAL,
];
