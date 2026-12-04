import dayjs from "dayjs";

import { CampaignStatus } from "@gc/shared";
import type { CampaignSummary } from "@gc/shared";

type BadgeVariant = "available" | "secondary" | "destructive";

// Merope's BUTTON_VARIANT_MAP and badge labels; merope calls a draft "INACTIVE", here it is DRAFT.
const STATUS_BADGES: Record<string, { label: string; variant: BadgeVariant }> = {
  [CampaignStatus.DRAFT]: { label: "Draft", variant: "secondary" },
  [CampaignStatus.ACTIVE]: { label: "Active", variant: "available" },
  [CampaignStatus.SCHEDULED]: { label: "Scheduled", variant: "secondary" },
  [CampaignStatus.COMPLETED]: { label: "Completed", variant: "secondary" },
  [CampaignStatus.EXPIRED]: { label: "Expired", variant: "destructive" },
  [CampaignStatus.INACTIVE]: { label: "Inactive", variant: "secondary" },
};

export const statusBadgeOf = (status: string) =>
  STATUS_BADGES[status] ?? { label: status, variant: "secondary" };

export const isDraft = (campaign: Pick<CampaignSummary, "status">) =>
  campaign.status === CampaignStatus.DRAFT;

export const campaignTitle = (name: string) => name.trim() || "Untitled Campaign";

export const campaignTypeLabel = (campaign: Pick<CampaignSummary, "isGrouped">) =>
  campaign.isGrouped ? "UGC · Grouped" : "UGC";

// Drafts reopen the wizard; published campaigns open their overview, like merope's handleCampaignRoute.
export const campaignHref = (campaign: Pick<CampaignSummary, "id" | "status">) =>
  isDraft(campaign) ? `/onboarding/${campaign.id}/basics` : `/campaigns/overview/${campaign.id}`;

export function campaignDateLine(
  campaign: Pick<CampaignSummary, "status" | "startDate" | "endedAt">,
) {
  const isRunning =
    campaign.status === CampaignStatus.ACTIVE || campaign.status === CampaignStatus.SCHEDULED;
  if (!isRunning || !campaign.startDate) return null;
  const start = dayjs(campaign.startDate).format("MMM DD, YYYY");
  if (!campaign.endedAt) return `From ${start}`;
  const end = dayjs(campaign.endedAt).format("MMM DD, YYYY");
  return start === end ? start : `${start} - ${end}`;
}
