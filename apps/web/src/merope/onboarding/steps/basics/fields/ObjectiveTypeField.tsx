import type { CampaignGoalType } from "@/merope/onboarding/campaign-basics/types";
import type { BasicsData } from "@/merope/onboarding/flows/types";
import {
  campaignGoalMapping,
  goalIconMap,
  goals,
} from "@/merope/onboarding/campaign-basics/constants";
import { SelectCard } from "@gc/ui";

interface ObjectiveTypeFieldProps {
  value: BasicsData["campaignGoalType"];
  onChange: (value: CampaignGoalType) => void;
}

export const ObjectiveTypeField = ({
  value,
  onChange,
}: ObjectiveTypeFieldProps) => (
  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
    {goals.map((goalKey) => {
      const goal = campaignGoalMapping[goalKey];
      const Icon = goalIconMap[goalKey];
      const isSelected = goalKey === value;

      return (
        <SelectCard
          key={goalKey}
          title={goal.title}
          icon={Icon}
          selected={isSelected}
          showCheckIcon
          className="scale-100 transition-all duration-300"
          onSelect={() => onChange(goalKey)}
          variant={isSelected ? "primary" : "default"}
        />
      );
    })}
  </div>
);
