import { MIN_CASH_REWARD_CENTS } from "@gc/shared";
import type { CampaignCreatorView } from "@gc/shared";

import { MoneyInput } from "./MoneyInput";

type CreatorRewardRowProps = {
  creator: CampaignCreatorView;
  cents: number;
  onChange: (cents: number) => void;
};

export function CreatorRewardRow({ creator, cents, onChange }: CreatorRewardRowProps) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border p-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium">{creator.displayName}</p>
        <p className="text-muted-foreground truncate text-xs">{creator.location}</p>
      </div>
      <MoneyInput
        id={`creator-reward-${creator.creatorUserId}`}
        label={`Reward for ${creator.displayName}`}
        className="w-36"
        cents={cents}
        invalid={cents < MIN_CASH_REWARD_CENTS}
        onChange={onChange}
      />
    </div>
  );
}
