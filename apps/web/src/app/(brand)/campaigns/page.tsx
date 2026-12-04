import { Button, Card, CardContent } from "@gc/ui";

import { campaignListResponseSchema } from "@gc/shared";

import { createCampaignAction } from "@/app/(wizard)/onboarding/actions";
import { apiFetch } from "@/lib/api";

import { CampaignRow } from "./_components/CampaignRow";

type CampaignsPageProps = { searchParams: Promise<{ error?: string }> };

export default async function CampaignsPage({ searchParams }: CampaignsPageProps) {
  const { error } = await searchParams;
  const result = await apiFetch("/campaigns", { schema: campaignListResponseSchema });
  const campaigns = result.ok ? result.data.campaigns : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Campaigns</h1>
          <p className="text-muted-foreground text-sm">Create and manage your UGC campaigns.</p>
        </div>
        <form action={createCampaignAction}>
          <Button type="submit" dataTestId="create-campaign-button">
            Create Campaign
          </Button>
        </form>
      </div>

      {(error === "create" || !result.ok) && (
        <p className="text-destructive text-sm" role="alert">
          {result.ok ? "We couldn't start a new campaign. Please try again." : result.message}
        </p>
      )}

      {campaigns.length > 0 ? (
        <ul className="space-y-3" aria-label="Your campaigns">
          {campaigns.map((campaign) => (
            <CampaignRow key={campaign.id} campaign={campaign} />
          ))}
        </ul>
      ) : (
        <Card>
          <CardContent className="space-y-1 p-10 text-center">
            <p className="font-medium">No campaigns yet</p>
            <p className="text-muted-foreground text-sm">
              Create your first campaign to start working with creators.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
