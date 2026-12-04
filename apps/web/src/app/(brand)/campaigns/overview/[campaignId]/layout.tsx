import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { CampaignStatus } from "@gc/shared";
import { Title } from "@gc/ui";

import { OverviewNav } from "./_components/OverviewNav";
import { loadOverviewCampaign } from "./_lib/load-overview";

type OverviewLayoutProps = { children: ReactNode; params: Promise<{ campaignId: string }> };

export default async function OverviewLayout({ children, params }: OverviewLayoutProps) {
  const { campaignId } = await params;
  const campaign = await loadOverviewCampaign(campaignId);
  if (campaign.status === CampaignStatus.DRAFT) redirect(`/onboarding/${campaign.id}/basics`);

  return (
    <div className="space-y-6">
      <Title variant="page" title={campaign.name || "Campaign Overview"} />
      <OverviewNav campaignId={campaign.id} isGrouped={campaign.basics.isGrouped} />
      {children}
    </div>
  );
}
