"use client";

import { useState } from "react";

import { VIDEO_DURATIONS, VIDEO_ORIENTATIONS, VIDEO_QUALITIES, VIDEO_TYPES } from "@gc/shared";
import type { CampaignDetail, VideoPreferencesStepInput } from "@gc/shared";

import { CampaignType } from "@/gql/enums";
import { pickEnum } from "@/helpers/pickEnum";
import type { VideoRequirementData } from "@/merope/onboarding/flows/types";
import { VideoPreferencesStepView } from "@/merope/onboarding/steps/videoPreferences/VideoPreferencesStepView";

import { saveVideoPreferencesAction } from "../actions";
import { WizardStepFrame } from "./WizardStepFrame";

export function VideoPreferencesStep({ campaign }: { campaign: CampaignDetail }) {
  const [video, setVideo] = useState<VideoPreferencesStepInput>(campaign.videoPreferences);

  const handleChange = (_index: number, patch: Partial<VideoRequirementData>) =>
    setVideo((current) => applyPatch(current, patch));

  const draft = { ...campaign, videoPreferences: video };

  return (
    <WizardStepFrame
      campaign={campaign}
      draft={draft}
      step="videoPreferences"
      save={() => saveVideoPreferencesAction(campaign.id, video)}
    >
      <VideoPreferencesStepView
        campaignType={CampaignType.UGC}
        videoRequirements={[video]}
        onRequirementChange={handleChange}
        onAddRequirement={() => {}}
        onRemoveRequirement={() => {}}
      />
    </WizardStepFrame>
  );
}

function applyPatch(current: VideoPreferencesStepInput, patch: Partial<VideoRequirementData>) {
  return {
    campaignVideoType:
      "campaignVideoType" in patch
        ? pickEnum(patch.campaignVideoType, VIDEO_TYPES)
        : current.campaignVideoType,
    videoOrientationType:
      "videoOrientationType" in patch
        ? pickEnum(patch.videoOrientationType, VIDEO_ORIENTATIONS)
        : current.videoOrientationType,
    videoDurationType:
      "videoDurationType" in patch
        ? pickEnum(patch.videoDurationType, VIDEO_DURATIONS)
        : current.videoDurationType,
    videoQualityType:
      "videoQualityType" in patch
        ? pickEnum(patch.videoQualityType, VIDEO_QUALITIES)
        : current.videoQualityType,
    script: patch.script ?? current.script,
  };
}
