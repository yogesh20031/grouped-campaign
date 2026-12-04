import { VideoQualityType } from "@/gql/enums";

export const VIDEO_QUALITY_LABELS: Record<VideoQualityType, string> = {
  [VideoQualityType.NONE]: "None",
  [VideoQualityType.HD_720P]: "HD (720p)",
  [VideoQualityType.FULL_HD_1080P]: "Full HD (1080p)",
  [VideoQualityType.QHD_2K]: "QHD (2K)",
  [VideoQualityType.UHD_4K]: "UHD (4K)",
};

export function formatVideoQuality(value: string | null | undefined): string {
  if (!value) return "";
  return VIDEO_QUALITY_LABELS[value as VideoQualityType] ?? value;
}
