import { CreatorPlanType, SplitMode } from "./enums";

export const MAX_INVITED_BRANDS = 3;

const CREATOR_FEE_BPS: Record<CreatorPlanType, number> = {
  [CreatorPlanType.FREE]: 750,
  [CreatorPlanType.PRO]: 250,
};

const assertCents = (value: number, name: string) => {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${name} must be a whole number of cents, got ${value}`);
  }
};

export const sumCents = (values: number[]) => values.reduce((total, value) => total + value, 0);

type SplitInput = {
  totalCents: number;
  invitedBrandCount: number;
  mode: SplitMode;
  organizerCents?: number;
};

type SplitResult = { organizerCents: number; invitedBrandCents: number };

export function splitFee({
  totalCents,
  invitedBrandCount,
  mode,
  organizerCents = 0,
}: SplitInput): SplitResult {
  assertCents(totalCents, "totalCents");
  assertCents(invitedBrandCount, "invitedBrandCount");
  if (invitedBrandCount === 0) return { organizerCents: totalCents, invitedBrandCents: 0 };

  const wanted =
    mode === SplitMode.EQUAL
      ? Math.floor(totalCents / (invitedBrandCount + 1))
      : Math.floor((totalCents - Math.min(Math.max(organizerCents, 0), totalCents)) / invitedBrandCount);

  // Leftover cents go to the organizer so the shares always add up to the fee.
  return { organizerCents: totalCents - wanted * invitedBrandCount, invitedBrandCents: wanted };
}

export const organizerShare = (totalCents: number, invitedBrandShares: number[]) =>
  totalCents - sumCents(invitedBrandShares);

type VideoChargeInput = {
  rewardCents: number;
  totalFeeCents: number;
  invitedBrandShares: Record<string, number>;
};

type VideoCharges = { organizerCents: number; invitedBrands: Record<string, number> };

export function videoCharges({
  rewardCents,
  totalFeeCents,
  invitedBrandShares,
}: VideoChargeInput): VideoCharges {
  assertCents(rewardCents, "rewardCents");
  assertCents(totalFeeCents, "totalFeeCents");
  const invitedBrands = Object.fromEntries(
    Object.entries(invitedBrandShares).map(([brandId, shareCents]) => [
      brandId,
      totalFeeCents === 0 ? 0 : Math.floor((shareCents * rewardCents) / totalFeeCents),
    ]),
  );
  return { organizerCents: rewardCents - sumCents(Object.values(invitedBrands)), invitedBrands };
}

type CreatorPayout = { grossCents: number; feeCents: number; netCents: number };

export function creatorPayout(grossCents: number, plan: CreatorPlanType): CreatorPayout {
  assertCents(grossCents, "grossCents");
  const feeCents = Math.round((grossCents * CREATOR_FEE_BPS[plan]) / 10_000);
  return { grossCents, feeCents, netCents: grossCents - feeCents };
}

export const formatCents = (cents: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100);
