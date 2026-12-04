"use client";

import dayjs from "dayjs";
import { useState } from "react";

import { Textarea } from "@gc/ui";

import {
  CampaignBrandRole,
  CREATOR_NICHES,
  OWNERSHIP_TYPES,
  PROMOTION_TYPES,
  USAGE_DURATIONS,
  USAGE_RIGHT_TYPES,
} from "@gc/shared";
import type { BasicsStepInput, CampaignDetail } from "@gc/shared";

import { ContentOwnershipType, UsageDurationType } from "@/gql/enums";
import { pickEnum, pickEnums } from "@/helpers/pickEnum";
import type { UsageRight } from "@/merope/onboarding/campaign-basics/types";
import type { BasicsData } from "@/merope/onboarding/flows/types";
import { DescriptionField } from "@/merope/onboarding/steps/basics/fields/DescriptionField";
import { EndDateField } from "@/merope/onboarding/steps/basics/fields/EndDateField";
import { NicheField } from "@/merope/onboarding/steps/basics/fields/NicheField";
import { ObjectiveTypeField } from "@/merope/onboarding/steps/basics/fields/ObjectiveTypeField";
import { PromotionTypeField } from "@/merope/onboarding/steps/basics/fields/PromotionTypeField";
import { UsageRightsDialog } from "@/merope/onboarding/steps/basics/fields/UsageRightsField";

import { saveBasicsAction } from "../actions";
import { GroupedCampaignOption } from "./GroupedCampaignOption";
import { StepField } from "./StepField";
import { WizardStepFrame } from "./WizardStepFrame";

const NICHE_OPTIONS = CREATOR_NICHES.map((niche) => ({ id: niche, name: niche }));

export function BasicsStep({ campaign }: { campaign: CampaignDetail }) {
  const [basics, setBasics] = useState<BasicsStepInput>(campaign.basics);
  const update = (patch: Partial<BasicsStepInput>) => setBasics((current) => ({ ...current, ...patch }));

  const invitedBrandCount = campaign.brands.filter((brand) => brand.role === CampaignBrandRole.PARTNER).length;

  const handlePromotionChange = (patch: Partial<BasicsData>) =>
    update({ campaignPromotionType: pickEnum(patch.campaignPromotionType, PROMOTION_TYPES) });

  const handleUsageRightChange = (usageRight: UsageRight) =>
    update({
      contentOwnershipType: pickEnum(usageRight.contentOwnershipType, OWNERSHIP_TYPES),
      businessUsageRightTypes: pickEnums(usageRight.businessUsageRightTypes, USAGE_RIGHT_TYPES),
      usageDurationType: pickEnum(usageRight.usageDurationType, USAGE_DURATIONS),
    });

  return (
    <WizardStepFrame
      campaign={campaign}
      step="basics"
      isGrouped={basics.isGrouped}
      save={() => saveBasicsAction(campaign.id, basics)}
    >
      <div className="space-y-6">
        <GroupedCampaignOption
          checked={basics.isGrouped}
          invitedBrandCount={invitedBrandCount}
          onCheckedChange={(isGrouped) => update({ isGrouped })}
        />

        <StepField label="Your Campaign Goal" testId="campaign-goal">
          <ObjectiveTypeField
            value={basics.campaignGoalType}
            onChange={(campaignGoalType) => update({ campaignGoalType })}
          />
        </StepField>

        <StepField
          label="I'm Promoting"
          testId="promotion-type"
          hint={basics.isGrouped ? "Each brand in the video is a place the creator visits." : undefined}
        >
          <PromotionTypeField basics={basics} onChange={handlePromotionChange} />
        </StepField>

        <StepField label="Campaign Niche" testId="campaign-niche">
          <NicheField niches={NICHE_OPTIONS} value={basics.niches} onChange={(niches) => update({ niches })} />
        </StepField>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <StepField label="Campaign End Date" testId="campaign-end-date">
            <EndDateField
              value={basics.endedAt}
              onChange={(date) => update({ endedAt: dayjs(date).endOf("day").toISOString() })}
            />
          </StepField>

          <StepField label="Configure Usage and Ownership Rights" testId="content-usage-rights">
            <UsageRightsDialog value={toUsageRight(basics)} onChange={handleUsageRightChange} />
          </StepField>
        </div>

        <StepField label="Tell us about your campaign" testId="campaign-description">
          <DescriptionField value={basics.description} onChange={(description) => update({ description })} />
        </StepField>

        <StepField
          label="What should the creator show at your place?"
          testId="organizer-brief"
          htmlFor="organizer-brief"
          hint={basics.isGrouped ? "Each invited brand adds its own part when it joins." : undefined}
        >
          <Textarea
            id="organizer-brief"
            value={basics.brief}
            maxLength={2000}
            placeholder="For example: film the espresso bar and our weekend pastry case."
            onChange={(event) => update({ brief: event.target.value })}
            dataTestId="organizer-brief-input"
          />
        </StepField>
      </div>
    </WizardStepFrame>
  );
}

function toUsageRight(basics: BasicsStepInput): UsageRight {
  return {
    contentOwnershipType: basics.contentOwnershipType ?? ContentOwnershipType.NONE,
    businessUsageRightTypes: basics.businessUsageRightTypes,
    usageDurationType: basics.usageDurationType ?? UsageDurationType.NONE,
  };
}
