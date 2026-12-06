import Link from "next/link";

import { Button, Card } from "@gc/ui";

import { CampaignBudgetCard } from "./_components/CampaignBudgetCard";
import { StatRow } from "./_components/StatRow";
import { VideoReviewList } from "./_components/VideoReviewList";
import { loadCampaignVideos, loadOverviewCampaign } from "./_lib/load-overview";
import { ACCEPTED_CREATOR_STATUSES } from "./_lib/status-meta";

type OverviewPageProps = { params: Promise<{ campaignId: string }> };

export default async function OverviewPage({ params }: OverviewPageProps) {
  const { campaignId } = await params;
  const [campaign, { videos }] = await Promise.all([
    loadOverviewCampaign(campaignId),
    loadCampaignVideos(campaignId),
  ]);
  const pending = videos.filter((video) => video.status === "PENDING");

  const stats = [
    {
      label: "Creators Onboarded",
      count: campaign.creators.filter((c) => ACCEPTED_CREATOR_STATUSES.includes(c.status)).length,
    },
    { label: "Contents Delivered", count: videos.length },
    {
      label: "Contents Approved",
      count: videos.filter((video) => video.status === "APPROVED").length,
    },
    { label: "Payouts Completed", count: 0 },
    { label: "Contents Live", count: 0 },
  ];

  return (
    <div className="space-y-6 pb-10">
      <StatRow stats={stats} />
      <div className="grid gap-6 @4xl:grid-cols-3">
        <Card className="p-4 sm:p-6 @4xl:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Video Review</h2>
            <Button asChild variant="link" dataTestId="view-all-videos">
              <Link href={`/campaigns/overview/${campaign.id}/content`}>View all</Link>
            </Button>
          </div>
          <VideoReviewList videos={pending} />
        </Card>
        <CampaignBudgetCard totalCents={campaign.rewards.totalFeeCents} spentCents={0} />
      </div>
    </div>
  );
}
