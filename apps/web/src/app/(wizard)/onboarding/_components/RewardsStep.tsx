"use client";

import { useState } from "react";

import {
  formatCents,
  MIN_CASH_REWARD_CENTS,
  RewardPaymentType,
  SplitMode,
  splitFee,
  sumCents,
} from "@gc/shared";
import type { CampaignDetail, RewardsStepInput } from "@gc/shared";

import { pickEnum } from "@/helpers/pickEnum";

import { saveRewardsAction } from "../actions";
import { activeInvitedBrands } from "../_lib/brands";
import { ChoiceCards } from "./ChoiceCards";
import { CreatorRewardRow } from "./CreatorRewardRow";
import { MoneyInput } from "./MoneyInput";
import { StepField } from "./StepField";
import { WhoPaysWhat } from "./WhoPaysWhat";
import { WizardStepFrame } from "./WizardStepFrame";

const PAYMENT_TYPES = [RewardPaymentType.FIXED, RewardPaymentType.CUSTOM] as const;
const SPLIT_MODES = [SplitMode.EQUAL, SplitMode.CUSTOM] as const;

const PAYMENT_OPTIONS = [
  {
    value: RewardPaymentType.FIXED,
    label: "Cash per Video",
    description: "Applied to all creators",
  },
  {
    value: RewardPaymentType.CUSTOM,
    label: "Customize per creator",
    description: "Set a reward for each creator",
  },
] as const;

export function RewardsStep({ campaign }: { campaign: CampaignDetail }) {
  const [rewards, setRewards] = useState<RewardsStepInput>(() => ({
    paymentType: pickEnum(campaign.rewards.paymentType, PAYMENT_TYPES) ?? RewardPaymentType.FIXED,
    fixedRewardCents: campaign.rewards.fixedRewardCents,
    customRewardCents: Object.fromEntries(
      campaign.creators.map((creator) => [creator.creatorUserId, creator.rewardCents]),
    ),
    splitMode: pickEnum(campaign.rewards.splitMode, SPLIT_MODES) ?? SplitMode.EQUAL,
    organizerShareCents: campaign.rewards.organizerShareCents,
  }));
  const update = (patch: Partial<RewardsStepInput>) =>
    setRewards((current) => ({ ...current, ...patch }));

  const isFixed = rewards.paymentType === RewardPaymentType.FIXED;
  const rewardFor = (creatorUserId: string) =>
    isFixed ? rewards.fixedRewardCents : (rewards.customRewardCents[creatorUserId] ?? 0);
  const totalCents = sumCents(campaign.creators.map((creator) => rewardFor(creator.creatorUserId)));
  const invitedBrands = activeInvitedBrands(campaign);
  const split = splitFee({
    totalCents,
    invitedBrandCount: invitedBrands.length,
    mode: rewards.splitMode,
    organizerCents: rewards.organizerShareCents,
  });

  const draft = {
    ...campaign,
    rewards: { ...campaign.rewards, fixedRewardCents: rewards.fixedRewardCents },
    creators: campaign.creators.map((creator) => ({
      ...creator,
      rewardCents: rewardFor(creator.creatorUserId),
    })),
  };

  return (
    <WizardStepFrame
      campaign={campaign}
      draft={draft}
      step="rewards"
      save={() => saveRewardsAction(campaign.id, rewards)}
    >
      <div className="space-y-8">
        <StepField
          label="Choose rewards for this campaign"
          testId="reward-type"
          hint={`Offer creators transparent payout align to campaign goals. Minimum ${formatCents(MIN_CASH_REWARD_CENTS)} per creator.`}
        >
          <ChoiceCards
            label="Compensation structure"
            testId="payment-type"
            value={rewards.paymentType}
            options={PAYMENT_OPTIONS}
            onChange={(paymentType) => update({ paymentType })}
          />
        </StepField>

        {isFixed ? (
          <StepField label="Cash per Video" testId="fixed-reward" htmlFor="fixed-reward-input">
            <MoneyInput
              id="fixed-reward-input"
              label="Cash per Video"
              className="max-w-xs"
              cents={rewards.fixedRewardCents}
              invalid={
                rewards.fixedRewardCents > 0 && rewards.fixedRewardCents < MIN_CASH_REWARD_CENTS
              }
              onChange={(fixedRewardCents) => update({ fixedRewardCents })}
            />
          </StepField>
        ) : (
          <StepField label="Reward per creator" testId="custom-rewards">
            <div className="space-y-2">
              {campaign.creators.map((creator) => (
                <CreatorRewardRow
                  key={creator.creatorUserId}
                  creator={creator}
                  cents={rewardFor(creator.creatorUserId)}
                  onChange={(cents) =>
                    update({
                      customRewardCents: {
                        ...rewards.customRewardCents,
                        [creator.creatorUserId]: cents,
                      },
                    })
                  }
                />
              ))}
            </div>
          </StepField>
        )}

        {campaign.creators.length === 0 && (
          <p className="text-muted-foreground text-sm">
            You haven&apos;t picked any creators yet. Go back to Creator Preferences to choose who
            makes the videos.
          </p>
        )}

        <div className="bg-secondary/40 flex items-center justify-between rounded-2xl p-4">
          <div>
            <p className="text-sm font-semibold">Total creator fee</p>
            <p className="text-muted-foreground text-xs">
              {campaign.creators.length} creator{campaign.creators.length === 1 ? "" : "s"}, one
              video each
            </p>
          </div>
          <p className="text-xl font-semibold" data-testid="total-creator-fee">
            {formatCents(totalCents)}
          </p>
        </div>

        {campaign.basics.isGrouped && (
          <WhoPaysWhat
            totalCents={totalCents}
            invitedBrandNames={invitedBrands.map((brand) => brand.name)}
            splitMode={rewards.splitMode}
            organizerShareCents={rewards.organizerShareCents}
            split={split}
            onSplitModeChange={(splitMode) => update({ splitMode })}
            onOrganizerShareChange={(organizerShareCents) => update({ organizerShareCents })}
          />
        )}
      </div>
    </WizardStepFrame>
  );
}
