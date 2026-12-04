import { describe, expect, it } from "vitest";

import { CreatorPlanType, SplitMode } from "./enums";
import { creatorPayout, formatCents, organizerShare, splitFee, sumCents, videoCharges } from "./money";

describe("splitFee", () => {
  it("gives the whole fee to the brand when the campaign is not grouped", () => {
    expect(splitFee({ totalCents: 30_000, invitedBrandCount: 0, mode: SplitMode.EQUAL })).toEqual({
      organizerCents: 30_000,
      invitedBrandCents: 0,
    });
  });

  it("splits equally", () => {
    expect(splitFee({ totalCents: 30_000, invitedBrandCount: 2, mode: SplitMode.EQUAL })).toEqual({
      organizerCents: 10_000,
      invitedBrandCents: 10_000,
    });
  });

  it("gives leftover cents to the organizer", () => {
    const split = splitFee({ totalCents: 50_000, invitedBrandCount: 2, mode: SplitMode.EQUAL });
    expect(split).toEqual({ organizerCents: 16_668, invitedBrandCents: 16_666 });
    expect(split.organizerCents + split.invitedBrandCents * 2).toBe(50_000);
  });

  it("uses the organizer's own share in custom mode", () => {
    expect(
      splitFee({ totalCents: 30_000, invitedBrandCount: 1, mode: SplitMode.CUSTOM, organizerCents: 10_000 }),
    ).toEqual({ organizerCents: 10_000, invitedBrandCents: 20_000 });
  });

  it("always adds up to the fee", () => {
    for (const totalCents of [100, 9_999, 30_000, 123_457]) {
      for (const invitedBrandCount of [1, 2, 3]) {
        for (const organizerCents of [0, 1, 3_333, totalCents, totalCents + 500]) {
          const split = splitFee({ totalCents, invitedBrandCount, mode: SplitMode.CUSTOM, organizerCents });
          expect(split.organizerCents + split.invitedBrandCents * invitedBrandCount).toBe(totalCents);
          expect(split.organizerCents).toBeGreaterThanOrEqual(0);
        }
      }
    }
  });
});

describe("organizerShare", () => {
  it("covers what invited brands do not pay", () => {
    expect(organizerShare(60_000, [20_000, 10_000])).toBe(30_000);
  });
});

describe("videoCharges", () => {
  it("charges each brand its part of one creator's reward", () => {
    const charges = videoCharges({
      rewardCents: 15_000,
      totalFeeCents: 30_000,
      invitedBrandShares: { bella: 10_000, page: 10_000 },
    });
    expect(charges).toEqual({ organizerCents: 5_000, invitedBrands: { bella: 5_000, page: 5_000 } });
  });

  it("adds up to the reward even when it does not divide evenly", () => {
    const charges = videoCharges({
      rewardCents: 20_000,
      totalFeeCents: 50_000,
      invitedBrandShares: { bella: 16_666, page: 16_666 },
    });
    expect(charges.organizerCents + sumCents(Object.values(charges.invitedBrands))).toBe(20_000);
  });
});

describe("creatorPayout", () => {
  it("takes 7.5% on the Free plan and 2.5% on Pro", () => {
    expect(creatorPayout(30_000, CreatorPlanType.FREE)).toEqual({
      grossCents: 30_000,
      feeCents: 2_250,
      netCents: 27_750,
    });
    expect(creatorPayout(30_000, CreatorPlanType.PRO).netCents).toBe(29_250);
  });
});

describe("formatCents", () => {
  it("shows cents only when needed", () => {
    expect(formatCents(30_000)).toBe("$300");
    expect(formatCents(16_668)).toBe("$166.68");
  });
});
