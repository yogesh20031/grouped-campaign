import dayjs from "dayjs";

import { CampaignBrandRole, formatCents } from "@gc/shared";
import type { CampaignDetail } from "@gc/shared";
import { Badge, Button } from "@gc/ui";

import { PhoneFrame } from "@/components/PhoneFrame";
import {
  videoDurationLabel,
  videoOrientationLabel,
  videoTypeLabel,
} from "@/helpers/campaignLabels";

import { activeInvitedBrands } from "../_lib/brands";

type CampaignPhonePreviewProps = { campaign: CampaignDetail };

// The job as a creator will get it on their phone. Built from the last saved draft, so it updates on each step.
export function CampaignPhonePreview({ campaign }: CampaignPhonePreviewProps) {
  const { basics, videoPreferences } = campaign;
  const brandLine = formatBrandLine(campaign);
  const videoSpecs = [
    videoTypeLabel(videoPreferences.campaignVideoType),
    videoOrientationLabel(videoPreferences.videoOrientationType),
    videoDurationLabel(videoPreferences.videoDurationType),
  ].filter(Boolean);

  return (
    <div className="space-y-3">
      <p className="text-muted-foreground text-center text-xs font-medium">What creators see</p>
      <PhoneFrame dataTestId="campaign-phone-preview">
        <div className="space-y-4">
          <div className="space-y-1">
            <Badge variant="secondary">New job</Badge>
            <h2 className="text-lg leading-tight font-semibold">
              {campaign.name || "Your campaign name"}
            </h2>
            {brandLine && <p className="text-muted-foreground text-xs">{brandLine}</p>}
          </div>

          <div className="bg-primary/10 rounded-2xl p-3">
            <p className="text-muted-foreground text-xs">Your reward</p>
            <p className="text-primary text-2xl font-semibold">{formatReward(campaign)}</p>
            {basics.endedAt && (
              <p className="text-muted-foreground text-xs">
                Due {dayjs(basics.endedAt).format("D MMM YYYY")}
              </p>
            )}
          </div>

          {basics.niches.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {basics.niches.map((niche) => (
                <Badge key={niche} variant="outline">
                  {niche}
                </Badge>
              ))}
            </div>
          )}

          <PreviewBlock title="About the campaign" text={basics.description} />
          {videoSpecs.length > 0 && <PreviewBlock title="Video" text={videoSpecs.join(" · ")} />}
          <PreviewBlock title="Script" text={videoPreferences.script} />

          <div className="flex gap-2 pt-2">
            <Button className="flex-1" size="sm" disabled dataTestId="phone-preview-accept">
              Accept
            </Button>
            <Button
              className="flex-1"
              size="sm"
              variant="outline"
              disabled
              dataTestId="phone-preview-decline"
            >
              Decline
            </Button>
          </div>
        </div>
      </PhoneFrame>
    </div>
  );
}

function PreviewBlock({ title, text }: { title: string; text: string }) {
  if (!text.trim()) return undefined;
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold">{title}</p>
      <p className="text-muted-foreground line-clamp-4 text-xs whitespace-pre-line">{text}</p>
    </div>
  );
}

// Organizer first, then only partners still in the deal; declined or replaced brands aren't in the video.
function formatBrandLine(campaign: CampaignDetail) {
  const organizerName = campaign.brands.find(
    (brand) => brand.role === CampaignBrandRole.ORGANIZER,
  )?.name;
  const partnerNames = campaign.basics.isGrouped
    ? activeInvitedBrands(campaign).map((brand) => brand.name)
    : [];
  const names = [organizerName, ...partnerNames].filter(Boolean);
  if (names.length === 0) return undefined;
  return partnerNames.length > 0 ? `Shared by ${names.join(", ")}` : `By ${names[0]}`;
}

function formatReward(campaign: CampaignDetail) {
  const rewards = campaign.creators
    .map((creator) => creator.rewardCents)
    .filter((cents) => cents > 0);
  if (rewards.length === 0)
    return campaign.rewards.fixedRewardCents
      ? formatCents(campaign.rewards.fixedRewardCents)
      : "Set in Rewards";
  const lowest = Math.min(...rewards);
  const highest = Math.max(...rewards);
  return lowest === highest
    ? formatCents(lowest)
    : `${formatCents(lowest)}–${formatCents(highest)}`;
}
