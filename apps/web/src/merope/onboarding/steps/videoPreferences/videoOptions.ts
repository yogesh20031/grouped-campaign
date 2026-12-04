import type { LucideIcon } from "lucide-react";
import {
  ArrowLeftRight,
  Box,
  Calendar,
  CalendarClock,
  CalendarDays,
  CalendarRange,
  ChefHat,
  Clock,
  Film,
  Gem,
  Info,
  MessageCircle,
  Monitor,
  Package,
  PlayCircle,
  Smartphone,
  Sparkles,
  Square,
  Star,
  Timer,
  TvMinimalPlay,
  Video,
  Watch,
  Zap,
} from "lucide-react";

import {
  CampaignVideoType,
  DeliveryFrequencyType,
  VideoDurationType,
  VideoOrientationType,
  VideoQualityType,
} from "@/gql/enums";

export const VIDEO_TYPE_OPTIONS: {
  value: CampaignVideoType;
  label: string;
  icon: LucideIcon;
}[] = [
  {
    value: CampaignVideoType.BEFORE_AFTER,
    label: "Before & After",
    icon: ArrowLeftRight,
  },
  { value: CampaignVideoType.INFORMATION, label: "Information", icon: Info },
  { value: CampaignVideoType.LIFESTYLE, label: "Lifestyle", icon: Sparkles },
  { value: CampaignVideoType.REVIEWS, label: "Reviews", icon: Star },
  {
    value: CampaignVideoType.PRODUCT_DEMO,
    label: "Product Demo",
    icon: Package,
  },
  { value: CampaignVideoType.RECIPES, label: "Recipes", icon: ChefHat },
  {
    value: CampaignVideoType.TESTIMONIALS,
    label: "Testimonials",
    icon: MessageCircle,
  },
  { value: CampaignVideoType.TUTORIALS, label: "Tutorials", icon: PlayCircle },
  { value: CampaignVideoType.UNBOXING, label: "Unboxing", icon: Box },
];

export const VIDEO_ORIENTATION_OPTIONS: {
  value: VideoOrientationType;
  label: string;
  icon: LucideIcon;
}[] = [
  { value: VideoOrientationType.LANDSCAPE, label: "Landscape", icon: Monitor },
  { value: VideoOrientationType.PORTRAIT, label: "Portrait", icon: Smartphone },
  { value: VideoOrientationType.SQUARE, label: "Square", icon: Square },
];

export const VIDEO_DURATION_OPTIONS: {
  value: VideoDurationType;
  label: string;
  icon: LucideIcon;
}[] = [
  {
    value: VideoDurationType.TIME_15_SECONDS,
    label: "15 seconds",
    icon: Zap,
  },
  {
    value: VideoDurationType.TIME_30_SECONDS,
    label: "30 seconds",
    icon: Timer,
  },
  {
    value: VideoDurationType.TIME_60_SECONDS,
    label: "60 seconds",
    icon: Clock,
  },
  {
    value: VideoDurationType.TIME_1_TO_5_MINUTES,
    label: "1 to 5 minutes",
    icon: Watch,
  },
  {
    value: VideoDurationType.TIME_GREATER_THAN_5_MINUTES,
    label: "More than 5 minutes",
    icon: Film,
  },
];

export const VIDEO_QUALITY_OPTIONS: {
  value: VideoQualityType;
  icon: LucideIcon;
}[] = [
  { value: VideoQualityType.HD_720P, icon: TvMinimalPlay },
  { value: VideoQualityType.FULL_HD_1080P, icon: Video },
  { value: VideoQualityType.QHD_2K, icon: Sparkles },
  { value: VideoQualityType.UHD_4K, icon: Gem },
];

export const DELIVERY_FREQUENCY_OPTIONS: {
  value: DeliveryFrequencyType;
  label: string;
  icon: LucideIcon;
}[] = [
  { value: DeliveryFrequencyType.WEEKLY, label: "Weekly", icon: CalendarDays },
  {
    value: DeliveryFrequencyType.BI_WEEKLY,
    label: "Bi-Weekly",
    icon: CalendarRange,
  },
  { value: DeliveryFrequencyType.MONTHLY, label: "Monthly", icon: Calendar },
  {
    value: DeliveryFrequencyType.QUARTERLY,
    label: "Quarterly",
    icon: CalendarClock,
  },
];
