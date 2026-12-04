"use client";

import { CampaignPromotionType, PROMOTION_TYPES } from "@gc/shared";
import type { BasicsStepInput } from "@gc/shared";
import { SelectCard } from "@gc/ui";

import {
  campaignProductMapping,
  productIconMap,
} from "@/merope/onboarding/campaign-basics/constants";
import { FillDetailsBadge } from "@/merope/onboarding/campaign-basics/fill-details-badge";

import { UrlPromotionModal } from "./UrlPromotionModal";

type PromotionBasics = Pick<BasicsStepInput, "campaignPromotionType" | "promotionDetails">;
type PromotionType = (typeof PROMOTION_TYPES)[number];

type PromotionTypeFieldProps = {
  basics: PromotionBasics;
  onChange: (patch: Partial<PromotionBasics>) => void;
};

const MODAL_KIND = {
  [CampaignPromotionType.PHYSICAL_PRODUCT]: "physical-product",
  [CampaignPromotionType.ONLINE_SERVICE]: "online-service",
} as const;

const hasModal = (key: PromotionType): key is keyof typeof MODAL_KIND => key in MODAL_KIND;

function isDetailsMissing(key: PromotionType, details: PromotionBasics["promotionDetails"]) {
  if (key === CampaignPromotionType.PHYSICAL_PRODUCT) {
    return !details?.productDescription.trim() || !details.productUrl.trim();
  }
  if (key === CampaignPromotionType.ONLINE_SERVICE) return !details?.productUrl.trim();
  return false;
}

export const PromotionTypeField = ({ basics, onChange }: PromotionTypeFieldProps) => {
  const selectedType = basics.campaignPromotionType;

  // Picking another type clears the details, since a product URL means nothing for a service.
  const handleCardClick = (key: PromotionType) => {
    if (selectedType === key) return;
    onChange({ campaignPromotionType: key, promotionDetails: null });
  };

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {PROMOTION_TYPES.map((key) => {
        const product = campaignProductMapping[key];
        const Icon = productIconMap[key];
        if (!product || !Icon) return null;

        const isSelected = key === selectedType;
        const showMissingDetailsWarning =
          isSelected && isDetailsMissing(key, basics.promotionDetails);
        const card = (
          <div className="relative">
            <SelectCard
              title={product.title}
              icon={Icon}
              selected={isSelected && !showMissingDetailsWarning}
              showCheckIcon={!showMissingDetailsWarning}
              variant={isSelected && !showMissingDetailsWarning ? "primary" : "default"}
              className="scale-100 cursor-pointer transition-all duration-300"
              dataTestId={`promotion-${key}`}
              onSelect={() => handleCardClick(key)}
            />
            {showMissingDetailsWarning && <FillDetailsBadge />}
          </div>
        );

        if (!hasModal(key)) return <div key={key}>{card}</div>;

        return (
          <UrlPromotionModal
            key={key}
            kind={MODAL_KIND[key]}
            trigger={card}
            value={isSelected ? basics.promotionDetails : null}
            onChange={(promotionDetails) =>
              onChange({ campaignPromotionType: key, promotionDetails })
            }
          />
        );
      })}
    </div>
  );
};
