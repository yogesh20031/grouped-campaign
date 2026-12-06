import { campaignListResponseSchema } from "@gc/shared";
import { Title } from "@gc/ui";

import { apiFetch } from "@/lib/api";

import { CampaignCard } from "./_components/CampaignCard";
import { CampaignsEmptyState } from "./_components/CampaignsEmptyState";
import { CampaignTableView } from "./_components/CampaignTableView";
import { CreateCampaignFloatButton } from "./_components/CreateCampaignFloatButton";
import { ListingControls } from "./_components/ListingControls";
import { applyListing, listingSearchSchema } from "./_lib/listing";

type CampaignsPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CampaignsPage({ searchParams }: CampaignsPageProps) {
  const params = await searchParams;
  const search = listingSearchSchema.parse(params);
  const result = await apiFetch("/campaigns", { schema: campaignListResponseSchema });
  const campaigns = result.ok ? result.data.campaigns : [];
  const shown = applyListing(campaigns, search);

  return (
    <div className="space-y-6 pb-24">
      <Title variant="page" title="Campaigns" description="Manage your campaigns." />

      {(params.error === "create" || !result.ok) && (
        <p className="text-destructive text-sm" role="alert">
          {result.ok
            ? "We couldn't start a new campaign. Please try again."
            : "Failed to load campaigns. Please try again."}
        </p>
      )}

      {result.ok && campaigns.length === 0 && <CampaignsEmptyState />}

      {campaigns.length > 0 && (
        <>
          <ListingControls search={search} />
          {shown.length === 0 && (
            <p className="text-muted-foreground py-10 text-center text-sm">
              No campaigns match “{search.name}”.
            </p>
          )}
          {shown.length > 0 && search.view === "list" && <CampaignTableView campaigns={shown} />}
          {shown.length > 0 && search.view === "grid" && (
            <ul
              className="grid grid-cols-1 gap-4 @xl:grid-cols-2 @4xl:grid-cols-3 @7xl:grid-cols-4"
              aria-label="Your campaigns"
            >
              {shown.map((campaign) => (
                <li key={campaign.id}>
                  <CampaignCard campaign={campaign} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      <CreateCampaignFloatButton />
    </div>
  );
}
