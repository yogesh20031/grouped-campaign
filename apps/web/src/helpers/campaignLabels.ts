import {
  DURATION_OPTIONS,
  OWNERSHIP_OPTIONS,
  USAGE_RIGHTS_OPTIONS,
} from "@/merope/onboarding/campaign-basics/constants";
import {
  VIDEO_DURATION_OPTIONS,
  VIDEO_ORIENTATION_OPTIONS,
  VIDEO_TYPE_OPTIONS,
} from "@/merope/onboarding/steps/videoPreferences/videoOptions";

type Option = { value: string; label: string };

const labelFrom = (options: readonly Option[], value: string | null | undefined) =>
  options.find((option) => option.value === value)?.label ?? "";

const OWNERSHIP_LABELS = OWNERSHIP_OPTIONS.map(({ value, title }) => ({ value, label: title }));
const USAGE_RIGHT_LABELS = USAGE_RIGHTS_OPTIONS.map(({ id, label }) => ({ value: id, label }));

export const videoTypeLabel = (value: string | null) => labelFrom(VIDEO_TYPE_OPTIONS, value);
export const videoOrientationLabel = (value: string | null) =>
  labelFrom(VIDEO_ORIENTATION_OPTIONS, value);
export const videoDurationLabel = (value: string | null) =>
  labelFrom(VIDEO_DURATION_OPTIONS, value);

export const ownershipOptionOf = (value: string | null) =>
  OWNERSHIP_OPTIONS.find((option) => option.value === value);
export const usageRightLabel = (value: string) => labelFrom(USAGE_RIGHT_LABELS, value);
export const usageDurationLabel = (value: string | null) => labelFrom(DURATION_OPTIONS, value);

export const usageRightsLabel = (usage: {
  contentOwnershipType: string | null;
  businessUsageRightTypes: string[];
  usageDurationType: string | null;
}) =>
  [
    labelFrom(OWNERSHIP_LABELS, usage.contentOwnershipType),
    usage.businessUsageRightTypes.map((right) => labelFrom(USAGE_RIGHT_LABELS, right)).join(", "),
    labelFrom(DURATION_OPTIONS, usage.usageDurationType),
  ]
    .filter(Boolean)
    .join(" · ");
