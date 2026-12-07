"use client";

import { Search } from "lucide-react";
import { useState } from "react";

import { Input, SelectableBadge } from "@gc/ui";

import { CREATOR_NICHES, MAX_CAMPAIGN_CREATORS } from "@gc/shared";
import type { CampaignDetail, CreatorDirectoryItem } from "@gc/shared";

import { saveCreatorPreferencesAction } from "../actions";
import { CreatorCard } from "./CreatorCard";
import { StepField } from "./StepField";
import { WizardStepFrame } from "./WizardStepFrame";

type CreatorPreferencesStepProps = {
  campaign: CampaignDetail;
  creators: CreatorDirectoryItem[];
};

export function CreatorPreferencesStep({ campaign, creators }: CreatorPreferencesStepProps) {
  const [selectedIds, setSelectedIds] = useState(() =>
    campaign.creators.map((creator) => creator.creatorUserId),
  );
  const [search, setSearch] = useState("");
  const [niche, setNiche] = useState<string | null>(null);

  const query = search.trim().toLowerCase();
  const visible = creators.filter(
    (creator) =>
      (!query || creator.displayName.toLowerCase().includes(query)) &&
      (!niche || creator.niches.includes(niche)),
  );
  const isFull = selectedIds.length >= MAX_CAMPAIGN_CREATORS;

  const toggle = (creatorUserId: string) =>
    setSelectedIds((current) =>
      current.includes(creatorUserId)
        ? current.filter((id) => id !== creatorUserId)
        : [...current, creatorUserId],
    );

  return (
    <WizardStepFrame
      campaign={campaign}
      step="creatorPreferences"
      save={() => saveCreatorPreferencesAction(campaign.id, { creatorUserIds: selectedIds })}
    >
      <div className="space-y-6">
        <StepField
          label={`Selected Creators (${selectedIds.length}/${MAX_CAMPAIGN_CREATORS})`}
          testId="selected-creators"
          hint={
            campaign.basics.isGrouped
              ? "Every creator you pick makes one video that all brands in this campaign get."
              : "Every creator you pick makes one video."
          }
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative sm:max-w-xs sm:flex-1">
              <Search
                className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
                aria-hidden
              />
              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search creators"
                aria-label="Search creators"
                className="pl-9"
                dataTestId="creator-search"
              />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by niche">
              {CREATOR_NICHES.map((option) => (
                <SelectableBadge
                  key={option}
                  variant={niche === option ? "primary" : "default"}
                  onClick={() => setNiche((current) => (current === option ? null : option))}
                >
                  {option}
                </SelectableBadge>
              ))}
            </div>
          </div>
        </StepField>

        {visible.length > 0 ? (
          <div className="@container">
            <div className="grid grid-cols-1 gap-4 @3xl:grid-cols-2">
              {visible.map((creator) => (
                <CreatorCard
                  key={creator.creatorUserId}
                  creator={creator}
                  selected={selectedIds.includes(creator.creatorUserId)}
                  disabled={isFull}
                  onToggle={() => toggle(creator.creatorUserId)}
                />
              ))}
            </div>
          </div>
        ) : (
          <p className="text-muted-foreground rounded-2xl border border-dashed p-8 text-center text-sm">
            No creators match your filters.
          </p>
        )}
      </div>
    </WizardStepFrame>
  );
}
