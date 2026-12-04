import type { PromotionType } from "@/merope/onboarding/campaign-basics/types";
import type { BasicsData } from "@/merope/onboarding/flows/types";
import {
  campaignProductMapping,
  productIconMap,
} from "@/merope/onboarding/campaign-basics/constants";
import { SelectCard } from "@gc/ui";


interface PromotionTypeFieldProps {
  basics: Pick<BasicsData, "campaignPromotionType">;
  onChange: (patch: Partial<BasicsData>) => void;
}

export const PromotionTypeField = ({
  basics,
  onChange,
}: PromotionTypeFieldProps) => {
  const selectedType = basics.campaignPromotionType;
  const handleCardClick = (key: PromotionType) => {
    if (selectedType === key) return;
    onChange({ campaignPromotionType: key });
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {(Object.keys(campaignProductMapping) as PromotionType[]).map((key) => {
        const product = campaignProductMapping[key];
        const Icon = productIconMap[key];
        const isSelected = key === selectedType;
        if (!product || !Icon) return null;

        return (
          <SelectCard
            key={key}
            title={product.title}
            icon={Icon}
            selected={isSelected}
            variant={isSelected ? "primary" : "default"}
            className="scale-100 cursor-pointer transition-all duration-300"
            onSelect={() => handleCardClick(key)}
          />
        );
      })}
    </div>
  );
};
