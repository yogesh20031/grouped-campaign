import { z } from "zod";

import { BusinessPlanType } from "../enums";

// List prices and copy from Veel's pricing page. Buying is mocked in v1: it switches the plan on
// without billing. `includes` names the plan whose features this one adds to.
export const BRAND_PLANS = [
  {
    id: BusinessPlanType.STARTER,
    name: "Starter",
    priceCents: 29_900,
    monthlyCredits: 45,
    includes: undefined,
    features: [
      "Collaborate with creators in your region",
      "Run UGC, influencer, long-term partnership and public campaigns",
      "Content licensing and payments handled automatically",
      "Run creator videos as Partnership Ads on Meta",
    ],
  },
  {
    id: BusinessPlanType.PRO,
    name: "Pro",
    priceCents: 49_900,
    monthlyCredits: 120,
    includes: "Starter",
    features: [
      "Unlock the full directory: 550K+ creators in 121+ countries",
      "Performance campaigns: pay creators per sale, click or view",
      "A dedicated success manager for your campaigns",
    ],
  },
] as const;

export type BrandPlan = (typeof BRAND_PLANS)[number];

export const PAID_PLAN_TYPES = [BusinessPlanType.STARTER, BusinessPlanType.PRO] as const;

export const buyPlanSchema = z.object({ planType: z.enum(PAID_PLAN_TYPES) });

export const buyPlanResponseSchema = z.object({ planType: z.enum(PAID_PLAN_TYPES) });

export const canSharePlan = (planType: string) => planType !== BusinessPlanType.FREE;

/** The paid plan's display name, or undefined for a brand on the free plan. */
export const brandPlanName = (planType: string) =>
  BRAND_PLANS.find((plan) => plan.id === planType)?.name;
