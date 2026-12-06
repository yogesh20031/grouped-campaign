import { notFound, redirect } from "next/navigation";

import {
  brandSuggestionsResponseSchema,
  CampaignStatus,
  campaignResponseSchema,
  creatorDirectoryResponseSchema,
  wizardStepsFor,
} from "@gc/shared";
import type { BrandSuggestion, CampaignDetail, CreatorDirectoryItem, WizardStep } from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { requireBrand } from "@/lib/session";

import { BasicsStep } from "../../_components/BasicsStep";
import { CreatorPreferencesStep } from "../../_components/CreatorPreferencesStep";
import { InviteBrandsStep } from "../../_components/InviteBrandsStep";
import { PreviewStep } from "../../_components/PreviewStep";
import { RewardsStep } from "../../_components/RewardsStep";
import { VideoPreferencesStep } from "../../_components/VideoPreferencesStep";
import { stepHref } from "../../_lib/steps";

type WizardStepPageProps = { params: Promise<{ campaignId: string; step: string }> };

export default async function WizardStepPage({ params }: WizardStepPageProps) {
  const { campaignId, step } = await params;
  await requireBrand();

  const result = await apiFetch(`/campaigns/${encodeURIComponent(campaignId)}`, {
    schema: campaignResponseSchema,
  });
  if (!result.ok) notFound();
  const { campaign } = result.data;
  if (campaign.status !== CampaignStatus.DRAFT) redirect("/campaigns");

  const current = wizardStepsFor(campaign.basics.isGrouped).find((candidate) => candidate === step);
  if (!current) redirect(stepHref(campaign.id, "basics"));

  const creators = current === "creatorPreferences" ? await loadCreatorDirectory() : [];
  const brandSuggestions = current === "inviteBrands" ? await loadBrandSuggestions() : [];

  return (
    <StepView
      key={`${campaign.id}-${current}`}
      campaign={campaign}
      step={current}
      creators={creators}
      brandSuggestions={brandSuggestions}
    />
  );
}

async function loadCreatorDirectory(): Promise<CreatorDirectoryItem[]> {
  const result = await apiFetch("/creators", { schema: creatorDirectoryResponseSchema });
  return result.ok ? result.data.creators : [];
}

async function loadBrandSuggestions(): Promise<BrandSuggestion[]> {
  const result = await apiFetch("/businesses/suggestions", {
    schema: brandSuggestionsResponseSchema,
  });
  return result.ok ? result.data.brands : [];
}

type StepViewProps = {
  campaign: CampaignDetail;
  step: WizardStep;
  creators: CreatorDirectoryItem[];
  brandSuggestions: BrandSuggestion[];
};

function StepView({ campaign, step, creators, brandSuggestions }: StepViewProps) {
  switch (step) {
    case "basics":
      return <BasicsStep campaign={campaign} />;
    case "videoPreferences":
      return <VideoPreferencesStep campaign={campaign} />;
    case "creatorPreferences":
      return <CreatorPreferencesStep campaign={campaign} creators={creators} />;
    case "inviteBrands":
      return <InviteBrandsStep campaign={campaign} suggestions={brandSuggestions} />;
    case "rewards":
      return <RewardsStep campaign={campaign} />;
    case "preview":
      return <PreviewStep campaign={campaign} />;
  }
}
