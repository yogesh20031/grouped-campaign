import type { VideoRequirementData } from "@/merope/onboarding/flows/types";
import { useEffect, useState } from "react";
import {
  CampaignType,
  CampaignVideoType,
  DeliveryFrequencyType,
  VideoDurationType,
  VideoOrientationType,
  VideoQualityType,
} from "@/gql/enums";
import { formatVideoQuality, sanitizeEnum } from "@/helpers";
import { VideoFieldLabel } from "@/merope/onboarding/video-preferences/video-field-label";
import {
  Card,
  cn,
  FieldLabel,
  SelectableBadge,
  SelectCard,
  Textarea,
  useIsMobile,
  VeelCustomAnimation,
} from "@gc/ui";
import {
  CheckCircle2,
  Plus,
  Video,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import {
  VIDEO_TYPE_OPTIONS,
  VIDEO_ORIENTATION_OPTIONS,
  VIDEO_DURATION_OPTIONS,
  VIDEO_QUALITY_OPTIONS,
  DELIVERY_FREQUENCY_OPTIONS,
} from "./videoOptions";

// ponytail: option labels hardcoded (old flow read enumNames from the server JSON schema);
// AI script generation returns with AI mutations in phase 2

const durationLabel = (value: string | null | undefined) =>
  VIDEO_DURATION_OPTIONS.find((option) => option.value === value)?.label ??
  sanitizeEnum(value ?? "");

const frequencyLabel = (value: string | null | undefined) =>
  DELIVERY_FREQUENCY_OPTIONS.find((option) => option.value === value)?.label ??
  sanitizeEnum(value ?? "");

type RequirementPatch = Partial<VideoRequirementData>;

const OrientationField = ({
  value,
  onChange,
}: {
  value: VideoOrientationType | null | undefined;
  onChange: (patch: RequirementPatch) => void;
}) => (
  <div className="space-y-3">
    <VideoFieldLabel label="Video Orientation" isMissing={false} />
    <div className="grid gap-4 md:grid-cols-3">
      {VIDEO_ORIENTATION_OPTIONS.map((option) => {
        const isSelected = option.value === value;
        return (
          <SelectCard
            key={option.value}
            title={option.label}
            icon={option.icon}
            selected={isSelected}
            variant={isSelected ? "primary" : "default"}
            showCheckIcon
            className="cursor-default transition-all duration-300"
            onSelect={() => onChange({ videoOrientationType: option.value })}
          />
        );
      })}
    </div>
  </div>
);

const TypeField = ({
  value,
  onChange,
}: {
  value: CampaignVideoType | null | undefined;
  onChange: (patch: RequirementPatch) => void;
}) => (
  <div className="space-y-3">
    <VideoFieldLabel label="Video Type" isMissing={false} />
    <div className="grid gap-3 md:grid-cols-3">
      {VIDEO_TYPE_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isSelected = option.value === value;
        return (
          <SelectableBadge
            key={option.value}
            variant={isSelected ? "primary" : "default"}
            onClick={() => onChange({ campaignVideoType: option.value })}
            className={cn(
              "w-full justify-start",
              !isSelected && "bg-card border-border rounded-2xl border",
            )}
            renderPrefix={() => <Icon className="size-4" />}
          >
            {option.label}
          </SelectableBadge>
        );
      })}
    </div>
  </div>
);

const DurationField = ({
  value,
  onChange,
}: {
  value: VideoDurationType | null | undefined;
  onChange: (patch: RequirementPatch) => void;
}) => (
  <div className="space-y-3">
    <VideoFieldLabel label="Video Duration" isMissing={false} />
    <div className="grid gap-3 md:grid-cols-3">
      {VIDEO_DURATION_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isSelected = option.value === value;
        return (
          <SelectableBadge
            key={option.value}
            variant={isSelected ? "primary" : "default"}
            onClick={() => onChange({ videoDurationType: option.value })}
            className={cn(
              "w-full justify-start",
              !isSelected && "bg-card border-border rounded-2xl border",
            )}
            renderPrefix={() => <Icon className="size-4" />}
          >
            {option.label}
          </SelectableBadge>
        );
      })}
    </div>
  </div>
);

const QualityField = ({
  value,
  onChange,
}: {
  value: VideoQualityType | null | undefined;
  onChange: (patch: RequirementPatch) => void;
}) => (
  <div className="space-y-3">
    <VideoFieldLabel label="Video Quality" isMissing={false} />
    <div className="grid gap-3 md:grid-cols-3">
      {VIDEO_QUALITY_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isSelected = option.value === value;
        return (
          <SelectableBadge
            key={option.value}
            variant={isSelected ? "primary" : "default"}
            onClick={() => onChange({ videoQualityType: option.value })}
            className={cn(
              "w-full justify-start",
              !isSelected && "bg-card border-border rounded-2xl border",
            )}
            renderPrefix={() => <Icon className="size-4" />}
          >
            {formatVideoQuality(option.value)}
          </SelectableBadge>
        );
      })}
    </div>
  </div>
);

const FrequencyField = ({
  value,
  onChange,
}: {
  value: DeliveryFrequencyType | null | undefined;
  onChange: (patch: RequirementPatch) => void;
}) => (
  <div className="space-y-3">
    <VideoFieldLabel label="Delivery Frequency" isMissing={false} />
    <div className="grid gap-4 md:grid-cols-3">
      {DELIVERY_FREQUENCY_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isSelected = option.value === value;
        return (
          <Card
            key={option.value}
            className={`group bg-card border-border relative flex cursor-default flex-col gap-3 overflow-hidden rounded-3xl border p-4 transition-all duration-300 hover:scale-105 hover:shadow-md ${
              isSelected
                ? "border-primary bg-primary/5 scale-[1.03] shadow-md"
                : "border-muted/40 bg-card/50 hover:border-primary/20 hover:bg-card"
            }`}
            onClick={() => onChange({ deliveryFrequencyType: option.value })}
          >
            <div className="flex items-start justify-between">
              <div
                className={`rounded-xl p-2 transition-colors duration-300 ${
                  isSelected
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-secondary text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-sm"
                }`}
              >
                <Icon className="size-4" />
              </div>
              <div
                className={`text-primary transition-all duration-300 ${
                  isSelected ? "scale-100 opacity-100" : "scale-95 opacity-0"
                }`}
              >
                <CheckCircle2 className="size-5" />
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <p
                className={`leading-none font-normal tracking-tight transition-colors duration-300 ${
                  isSelected
                    ? "text-primary"
                    : "text-muted-foreground group-hover:text-primary"
                }`}
              >
                {option.label}
              </p>
            </div>
          </Card>
        );
      })}
    </div>
  </div>
);

const ScriptField = ({
  value,
  onChange,
  action,
}: {
  value: string | null | undefined;
  onChange: (patch: RequirementPatch) => void;
  action?: React.ReactNode;
}) => (
  <div className="w-full space-y-3">
    <VideoFieldLabel label="Video Script" isMissing={false}>
      {action}
    </VideoFieldLabel>
    <div className="flex w-full items-center gap-2">
      <Textarea
        dataTestId="video-script-input"
        data-echo="video-script-input"
        value={value || ""}
        onChange={(e) => onChange({ script: e.target.value })}
        placeholder="Provide the script for the video"
        className="bg-card border-border max-h-36 flex-1 rounded-2xl border sm:max-h-60"
      />
    </div>
  </div>
);

const MAX_VIDEOS = 1;

interface VideoPreferencesStepViewProps {
  campaignType: CampaignType;
  videoRequirements: VideoRequirementData[];
  onRequirementChange: (index: number, patch: RequirementPatch) => void;
  onAddRequirement: () => void;
  onRemoveRequirement: (index: number) => void;
  renderScriptAction?: (index: number) => React.ReactNode;
}

export const VideoPreferencesStepView = ({
  campaignType,
  videoRequirements,
  onRequirementChange,
  onAddRequirement,
  onRemoveRequirement,
  renderScriptAction,
}: VideoPreferencesStepViewProps) => {
  const isMobile = useIsMobile();
  const isPartnershipProgram =
    campaignType === CampaignType.PARTNERSHIP_PROGRAM;

  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const videoCount = videoRequirements.length;

  useEffect(() => {
    if (selectedVideoIndex >= videoCount && videoCount > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedVideoIndex(videoCount - 1);
    }
  }, [videoCount, selectedVideoIndex]);

  const currentRequirement = videoRequirements[selectedVideoIndex];

  const handleAddVideo = () => {
    if (videoCount >= MAX_VIDEOS) return;
    onAddRequirement();
    setSelectedVideoIndex(videoCount);
  };

  const handleRemoveVideo = (index: number) => {
    if (videoCount <= 1) return;
    onRemoveRequirement(index);
    if (selectedVideoIndex >= index) {
      setSelectedVideoIndex(Math.max(0, selectedVideoIndex - 1));
    }
  };

  const handleChange = (patch: RequirementPatch) =>
    onRequirementChange(selectedVideoIndex, patch);

  return (
    <div className="grid w-full grid-cols-1 gap-4">
      <div>
        <FieldLabel
          dataTestId="video-cards-label"
          data-echo="video-cards-label"
          className="mb-4"
        >
          Specify Video Requirement
        </FieldLabel>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 sm:gap-4 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {videoRequirements.map((requirementData, index) => {
              const hasData =
                requirementData.campaignVideoType !== CampaignVideoType.NONE ||
                requirementData.videoOrientationType !==
                  VideoOrientationType.NONE ||
                requirementData.videoDurationType !== VideoDurationType.NONE ||
                requirementData.script ||
                (isPartnershipProgram && requirementData.deliveryFrequencyType);

              const isSelected = selectedVideoIndex === index;
              const canRemove = videoCount > 1;

              return (
                <motion.div
                  key={index}
                  exit={{ opacity: 0, scale: 0.9, y: -20, x: -20 }}
                >
                  <VeelCustomAnimation
                    variant="fade-in"
                    direction="from-bottom"
                  >
                    <div className="relative">
                      <Card
                        onClick={() => setSelectedVideoIndex(index)}
                        className={cn(
                          "group relative flex h-full cursor-default flex-col overflow-visible! shadow-sm transition-all duration-300 hover:shadow-md",
                          isMobile
                            ? "min-h-20 gap-2 p-2.5"
                            : "min-h-[140px] gap-3 p-4 hover:scale-103",
                          isSelected
                            ? "border-primary shadow-md"
                            : "bg-card/50 hover:bg-card",
                          isSelected && !isMobile && "scale-[1.03]",
                        )}
                      >
                        <div className="flex h-full items-start justify-between">
                          <div
                            className={cn("flex-1", isMobile ? "pr-6" : "pr-8")}
                          >
                            <h3
                              className={cn(
                                "leading-none font-normal tracking-tight transition-colors duration-300",
                                isMobile ? "text-sm" : "text-base",
                                isSelected
                                  ? "text-primary"
                                  : "text-muted-foreground group-hover:text-primary",
                              )}
                            >
                              Video {index + 1}
                            </h3>
                            {hasData && (
                              <div className="mt-2 hidden space-y-1 sm:block">
                                {requirementData.campaignVideoType !==
                                  CampaignVideoType.NONE && (
                                  <p className="text-muted-foreground text-sm">
                                    Type:{" "}
                                    {sanitizeEnum(
                                      requirementData.campaignVideoType,
                                    )}
                                  </p>
                                )}
                                {requirementData.videoOrientationType !==
                                  VideoOrientationType.NONE && (
                                  <p className="text-muted-foreground text-sm">
                                    Orientation:{" "}
                                    {sanitizeEnum(
                                      requirementData.videoOrientationType,
                                    )}
                                  </p>
                                )}
                                {requirementData.videoDurationType !==
                                  VideoDurationType.NONE && (
                                  <p className="text-muted-foreground text-sm">
                                    Duration:{" "}
                                    {durationLabel(
                                      requirementData.videoDurationType,
                                    )}
                                  </p>
                                )}
                                {isPartnershipProgram &&
                                  requirementData.deliveryFrequencyType && (
                                    <p className="text-muted-foreground text-sm">
                                      Delivery Frequency:{" "}
                                      {frequencyLabel(
                                        requirementData.deliveryFrequencyType,
                                      )}
                                    </p>
                                  )}
                              </div>
                            )}
                            {!hasData && !isSelected && (
                              <p
                                className={cn(
                                  "text-muted-foreground mt-2",
                                  isMobile ? "text-xs" : "text-sm",
                                )}
                              >
                                Click to configure
                              </p>
                            )}
                          </div>
                          <div
                            className={cn(
                              "text-primary transition-all duration-300",
                              isSelected
                                ? "scale-100 opacity-100"
                                : "scale-95 opacity-0",
                            )}
                          >
                            <CheckCircle2
                              className={isMobile ? "size-4" : "size-5"}
                            />
                          </div>
                        </div>
                        {canRemove && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveVideo(index);
                            }}
                            className={cn(
                              "absolute -top-1 -right-1 flex items-center justify-center rounded-full bg-red-500 text-white transition-all duration-200 ease-in-out hover:bg-red-600",
                              isMobile
                                ? "h-5 w-5 opacity-100"
                                : "h-6 w-6 opacity-0 group-hover:opacity-100",
                            )}
                            aria-label="Remove video"
                          >
                            <X
                              className={isMobile ? "h-3 w-3" : "h-3.5 w-3.5"}
                            />
                          </button>
                        )}
                      </Card>
                    </div>
                  </VeelCustomAnimation>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {videoCount < MAX_VIDEOS && (
            <VeelCustomAnimation
              variant="fade-in"
              direction="from-left"
              custom={1}
              transition={{ duration: 0.1, ease: [0.16, 1, 0.3, 1] }}
            >
              <button
                type="button"
                onClick={handleAddVideo}
                className={cn(
                  "hover:border-primary group hover:bg-primary/10 flex h-full w-full items-center justify-center rounded-3xl border border-dashed border-gray-300 transition-colors",
                  isMobile ? "min-h-20" : "min-h-[120px]",
                )}
                aria-label="Add video"
              >
                <div
                  className={cn(
                    "flex flex-col items-center",
                    isMobile ? "gap-1" : "gap-2",
                  )}
                >
                  <Plus
                    className={cn(
                      "group-hover:text-primary text-gray-400 transition-colors",
                      isMobile ? "h-4 w-4" : "h-6 w-6",
                    )}
                  />
                </div>
              </button>
            </VeelCustomAnimation>
          )}
        </div>
      </div>

      {currentRequirement && (
        <div className="rounded-2xl p-4 shadow-sm">
          <div
            className={cn(
              "grid gap-8",
              isMobile ? "grid-cols-1" : "grid-cols-2",
            )}
          >
            {isMobile ? (
              <>
                <TypeField
                  value={currentRequirement.campaignVideoType}
                  onChange={handleChange}
                />
                <OrientationField
                  value={currentRequirement.videoOrientationType}
                  onChange={handleChange}
                />
                <DurationField
                  value={currentRequirement.videoDurationType}
                  onChange={handleChange}
                />
                <QualityField
                  value={currentRequirement.videoQualityType}
                  onChange={handleChange}
                />
                {isPartnershipProgram && (
                  <FrequencyField
                    value={currentRequirement.deliveryFrequencyType}
                    onChange={handleChange}
                  />
                )}
                <ScriptField
                  value={currentRequirement.script}
                  onChange={handleChange}
                  action={renderScriptAction?.(selectedVideoIndex)}
                />
              </>
            ) : (
              <>
                <div className="space-y-8">
                  <OrientationField
                    value={currentRequirement.videoOrientationType}
                    onChange={handleChange}
                  />
                  <TypeField
                    value={currentRequirement.campaignVideoType}
                    onChange={handleChange}
                  />
                  {isPartnershipProgram && (
                    <ScriptField
                      value={currentRequirement.script}
                      onChange={handleChange}
                      action={renderScriptAction?.(selectedVideoIndex)}
                    />
                  )}
                </div>
                <div className="space-y-8">
                  <DurationField
                    value={currentRequirement.videoDurationType}
                    onChange={handleChange}
                  />
                  <QualityField
                    value={currentRequirement.videoQualityType}
                    onChange={handleChange}
                  />
                  {isPartnershipProgram ? (
                    <FrequencyField
                      value={currentRequirement.deliveryFrequencyType}
                      onChange={handleChange}
                    />
                  ) : (
                    <ScriptField
                      value={currentRequirement.script}
                      onChange={handleChange}
                      action={renderScriptAction?.(selectedVideoIndex)}
                    />
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
