import { z } from "zod";

import { BusinessPlanType } from "../enums";

// List prices from the product PDF. Buying is mocked in v1: it switches the plan on without billing.
export const BRAND_PLANS = [
  {
    id: BusinessPlanType.STARTER,
    name: "Starter",
    priceCents: 29_900,
    features: [
      "Share approved videos to Instagram, TikTok, YouTube and Facebook",
      "Run grouped campaigns",
    ],
  },
  {
    id: BusinessPlanType.PRO,
    name: "Pro",
    priceCents: 49_900,
    features: ["Everything in Starter", "Priority creator matching"],
  },
] as const;

export const PAID_PLAN_TYPES = [BusinessPlanType.STARTER, BusinessPlanType.PRO] as const;

export const buyPlanSchema = z.object({ planType: z.enum(PAID_PLAN_TYPES) });

export const buyPlanResponseSchema = z.object({ planType: z.enum(PAID_PLAN_TYPES) });

export const canSharePlan = (planType: string) => planType !== BusinessPlanType.FREE;

/** The paid plan's display name, or undefined for a brand on the free plan. */
export const brandPlanName = (planType: string) =>
  BRAND_PLANS.find((plan) => plan.id === planType)?.name;
