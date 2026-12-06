import dayjs from "dayjs";

import { Alert, AlertDescription, AlertTitle } from "@gc/ui";

import {
  CampaignBrandRole,
  formatCents,
  PROMOTION_TYPES,
  RewardPaymentType,
  WIZARD_STEP_LABELS,
} from "@gc/shared";
import type { CampaignDetail, WizardStep } from "@gc/shared";

import { formatVideoQuality, sanitizeEnum } from "@/helpers";
import {
  usageRightsLabel,
  videoDurationLabel,
  videoOrientationLabel,
  videoTypeLabel,
} from "@/helpers/campaignLabels";
import { pickEnum } from "@/helpers/pickEnum";
import { campaignProductMapping } from "@/merope/onboarding/campaign-basics/constants";

import { activeInvitedBrands } from "../_lib/brands";
import { stepHref } from "../_lib/steps";
import { LaunchCampaignDialog } from "./LaunchCampaignDialog";
import { PreviewRow } from "./PreviewRow";
import { PreviewSection } from "./PreviewSection";
import { WizardStepFrame } from "./WizardStepFrame";

export function PreviewStep({ campaign }: { campaign: CampaignDetail }) {
  const { basics, videoPreferences, creators, rewards, missingFields } = campaign;
  const invitedBrands = activeInvitedBrands(campaign);
  const missingIn = (step: WizardStep) =>
    missingFields.filter((field) => field.step === step).length;
  const section = (step: WizardStep) => ({
    title: WIZARD_STEP_LABELS[step],
    editHref: stepHref(campaign.id, step),
    missingCount: missingIn(step),
  });
  const promotion = pickEnum(basics.campaignPromotionType, PROMOTION_TYPES);

  return (
    <WizardStepFrame
      campaign={campaign}
      step="preview"
      primaryAction={
        <LaunchCampaignDialog campaignId={campaign.id} canLaunch={missingFields.length === 0} />
      }
    >
      <div className="space-y-4">
        {missingFields.length > 0 && (
          <Alert variant="warning" data-testid="missing-fields">
            <AlertTitle>Missing fields</AlertTitle>
            <AlertDescription>
              <p>Complete all steps to publish.</p>
              <ul className="mt-1 list-disc pl-5">
                {missingFields.map((field) => (
                  <li key={`${field.step}-${field.label}`}>
                    {WIZARD_STEP_LABELS[field.step]}: {field.label}
                  </li>
                ))}
              </ul>
            </AlertDescription>
          </Alert>
        )}

        <PreviewSection {...section("basics")} description="Foundation of your campaign">
          <PreviewRow label="Campaign type">
            {basics.isGrouped ? "UGC · Grouped campaign" : "UGC"}
          </PreviewRow>
          <PreviewRow label="Goal">{sanitizeEnum(basics.campaignGoalType)}</PreviewRow>
          <PreviewRow label="Promoting">
            {promotion && campaignProductMapping[promotion]?.title}
          </PreviewRow>
          {basics.promotionDetails && (
            <PreviewRow label="Product">
              {[basics.promotionDetails.productDescription, basics.promotionDetails.productUrl]
                .filter(Boolean)
                .join(" · ")}
            </PreviewRow>
          )}
          <PreviewRow label="Niche">{basics.niches.join(", ")}</PreviewRow>
          <PreviewRow label="End date">
            {basics.endedAt && dayjs(basics.endedAt).format("MMM DD, YYYY")}
          </PreviewRow>
          <PreviewRow label="Usage rights">{usageRightsLabel(basics)}</PreviewRow>
          <PreviewRow label="Description">{basics.description}</PreviewRow>
        </PreviewSection>

        <PreviewSection {...section("videoPreferences")} description="Content requirements">
          <PreviewRow label="Video type">
            {videoTypeLabel(videoPreferences.campaignVideoType)}
          </PreviewRow>
          <PreviewRow label="Orientation">
            {videoOrientationLabel(videoPreferences.videoOrientationType)}
          </PreviewRow>
          <PreviewRow label="Duration">
            {videoDurationLabel(videoPreferences.videoDurationType)}
          </PreviewRow>
          <PreviewRow label="Quality">
            {videoPreferences.videoQualityType &&
              formatVideoQuality(videoPreferences.videoQualityType)}
          </PreviewRow>
          <PreviewRow label="Script">{videoPreferences.script}</PreviewRow>
        </PreviewSection>

        <PreviewSection {...section("creatorPreferences")} description="Who makes the videos">
          <PreviewRow label={`Creators (${creators.length})`}>
            {creators
              .map((creator) => `${creator.displayName} ${formatCents(creator.rewardCents)}`)
              .join(", ")}
          </PreviewRow>
        </PreviewSection>

        {basics.isGrouped && (
          <PreviewSection {...section("inviteBrands")} description="Who you're inviting">
            <PreviewRow label={`Invited brands (${invitedBrands.length})`}>
              {invitedBrands.map((brand) => `${brand.name} (${brand.email})`).join(", ")}
            </PreviewRow>
          </PreviewSection>
        )}

        <PreviewSection {...section("rewards")} description="Compensation structure">
          <PreviewRow label="Total creator fee">{formatCents(rewards.totalFeeCents)}</PreviewRow>
          <PreviewRow label="Reward">
            {rewards.paymentType === RewardPaymentType.FIXED
              ? `${formatCents(rewards.fixedRewardCents)} per video`
              : "Customized per creator"}
          </PreviewRow>
          {basics.isGrouped && invitedBrands.length > 0 && (
            <PreviewRow label="Who pays what">
              You pay {formatCents(organizerShareOf(campaign))}, invited brands{" "}
              {formatCents(rewards.invitedBrandShareCents)} each, when they approve each video
            </PreviewRow>
          )}
        </PreviewSection>
      </div>
    </WizardStepFrame>
  );
}

const organizerShareOf = (campaign: CampaignDetail) =>
  campaign.brands.find((brand) => brand.role === CampaignBrandRole.ORGANIZER)?.shareCents ??
  campaign.rewards.totalFeeCents;
