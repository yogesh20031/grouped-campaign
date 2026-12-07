import {
  BusinessPlanType,
  CampaignBrandRole,
  CampaignBrandStatus,
  CreatorPlanType,
  prisma,
  RewardPaymentType,
} from "@gc/db";
import type { Prisma } from "@gc/db";
import {
  campaignDetailSchema,
  campaignMissingFields,
  promotionDetailsSchema,
  splitFee,
  sumCents,
} from "@gc/shared";
import type { CampaignDetail } from "@gc/shared";

import { forbidden, notFound } from "../lib/errors";

type Tx = Prisma.TransactionClient;

export const campaignInclude = {
  organizerBusiness: { include: { owner: true } },
  videoRequirements: { orderBy: { position: "asc" } },
  creators: {
    orderBy: { createdAt: "asc" },
    include: { creator: { include: { creatorProfile: true } } },
  },
  brands: { orderBy: { createdAt: "asc" }, include: { business: true } },
} satisfies Prisma.CampaignInclude;

export type CampaignWithRelations = Prisma.CampaignGetPayload<{ include: typeof campaignInclude }>;

export const activeInvitedBrands = (campaign: CampaignWithRelations) =>
  campaign.brands.filter(
    (brand) =>
      brand.role === CampaignBrandRole.PARTNER &&
      (brand.status === CampaignBrandStatus.INVITED ||
        brand.status === CampaignBrandStatus.ACCEPTED),
  );

export async function loadCampaign(id: string, client: Tx | typeof prisma = prisma) {
  const campaign = await client.campaign.findUnique({ where: { id }, include: campaignInclude });
  if (!campaign) throw notFound("Campaign not found.");
  return campaign;
}

// Keeps rewards, the total fee and every brand's share in step after any wizard change.
export async function recalculateMoney(tx: Tx, campaignId: string) {
  const campaign = await loadCampaign(campaignId, tx);

  if (campaign.paymentType === RewardPaymentType.FIXED) {
    await tx.campaignCreator.updateMany({
      where: { campaignId },
      data: { rewardCents: campaign.fixedRewardCents },
    });
  }
  const rewards = await tx.campaignCreator.findMany({
    where: { campaignId },
    select: { rewardCents: true },
  });
  const totalFeeCents = sumCents(rewards.map((reward) => reward.rewardCents));

  const invited = activeInvitedBrands(campaign);
  const split = splitFee({
    totalCents: totalFeeCents,
    invitedBrandCount: invited.length,
    mode: campaign.splitMode,
    organizerCents: campaign.organizerShareCents,
  });

  await tx.campaign.update({ where: { id: campaignId }, data: { totalFeeCents } });
  await tx.campaignBrand.updateMany({
    where: { campaignId, role: CampaignBrandRole.ORGANIZER },
    data: { shareCents: split.organizerCents },
  });
  await tx.campaignBrand.updateMany({
    where: { id: { in: invited.map((brand) => brand.id) } },
    data: { shareCents: split.invitedBrandCents },
  });
  await tx.campaignBrand.updateMany({
    where: {
      campaignId,
      role: CampaignBrandRole.PARTNER,
      id: { notIn: invited.map((brand) => brand.id) },
    },
    data: { shareCents: 0 },
  });
}

export function serializeCampaign(campaign: CampaignWithRelations): CampaignDetail {
  const requirement = campaign.videoRequirements[0];
  const organizer = campaign.brands.find((brand) => brand.role === CampaignBrandRole.ORGANIZER);
  const invited = activeInvitedBrands(campaign);

  const detail = {
    id: campaign.id,
    status: campaign.status,
    campaignType: campaign.campaignType,
    name: campaign.name,
    lastSavedStep: campaign.lastSavedStep,
    publishedAt: campaign.publishedAt?.toISOString() ?? null,
    basics: {
      isGrouped: campaign.isGrouped,
      campaignGoalType: campaign.campaignGoalType,
      campaignPromotionType: campaign.campaignPromotionType,
      promotionDetails: promotionDetailsSchema.safeParse(campaign.promotionDetails).data ?? null,
      niches: campaign.niches,
      endedAt: campaign.endedAt?.toISOString() ?? null,
      description: campaign.description,
      contentOwnershipType: campaign.contentOwnershipType,
      businessUsageRightTypes: campaign.businessUsageRightTypes,
      usageDurationType: campaign.usageDurationType,
      sharingPersonaType: campaign.sharingPersonaType,
      sharingPlatforms: campaign.sharingPlatforms,
      brief: organizer?.brief ?? "",
    },
    videoPreferences: {
      campaignVideoType: requirement?.campaignVideoType ?? null,
      videoOrientationType: requirement?.videoOrientationType ?? null,
      videoDurationType: requirement?.videoDurationType ?? null,
      videoQualityType: requirement?.videoQualityType ?? null,
      script: requirement?.script ?? "",
    },
    creators: campaign.creators.map(({ creator, creatorUserId, rewardCents, status }) => ({
      creatorUserId,
      displayName: creator.creatorProfile?.displayName ?? creator.fullName,
      bio: creator.creatorProfile?.bio ?? "",
      location: creator.creatorProfile?.location ?? "",
      followerRange: creator.creatorProfile?.followerRange ?? "",
      niches: creator.creatorProfile?.niches ?? [],
      platforms: creator.creatorProfile?.platforms ?? [],
      rating: creator.creatorProfile?.rating ?? 0,
      videoCount: creator.creatorProfile?.videoCount ?? 0,
      avatarUrl: creator.creatorProfile?.avatarUrl ?? null,
      planType: creator.creatorProfile?.planType ?? CreatorPlanType.FREE,
      rewardCents,
      status,
    })),
    brands: campaign.brands.map((brand) => ({
      id: brand.id,
      role: brand.role,
      status: brand.status,
      name: brand.business?.name ?? brand.invitedName ?? "",
      email: brandEmail(brand, campaign.organizerBusiness.owner.email),
      shareCents: brand.shareCents,
      brief: brand.brief,
      suggestedBusinessId: brand.suggestedBusinessId,
      planType: brand.business?.planType ?? BusinessPlanType.FREE,
    })),
    rewards: {
      paymentType: campaign.paymentType === RewardPaymentType.FIXED ? "Fixed" : "Custom",
      fixedRewardCents: campaign.fixedRewardCents,
      splitMode: campaign.splitMode,
      organizerShareCents: organizer?.shareCents ?? 0,
      totalFeeCents: campaign.totalFeeCents,
      invitedBrandShareCents: invited[0]?.shareCents ?? 0,
    },
    launch: {
      launchType: campaign.launchType,
      startDate: campaign.startDate?.toISOString() ?? null,
      timezone: campaign.timezone,
      contentDueBy: campaign.contentDueBy,
      participationType: campaign.participationType,
    },
  };

  // The database stores these enums as plain strings, so parsing proves the shape before it leaves the API.
  return campaignDetailSchema.parse({ ...detail, missingFields: campaignMissingFields(detail) });
}

export async function requireCampaignMember(campaignId: string, businessId: string) {
  const campaign = await loadCampaign(campaignId);
  const membership = campaign.brands.find((brand) => brand.businessId === businessId);
  // Same answer for "not yours" and "does not exist", so ids of other brands' campaigns are not confirmed.
  if (!membership) throw notFound("Campaign not found.");
  return { campaign, membership };
}

// Guards the wizard's edit routes: only the organizer brand may change a campaign, and only while it
// is still a draft.
export async function requireOrganizerDraft(campaignId: string, businessId: string) {
  const { campaign, membership } = await requireCampaignMember(campaignId, businessId);
  if (membership.role !== CampaignBrandRole.ORGANIZER) {
    throw forbidden("Only the brand that created this campaign can change it.");
  }
  if (campaign.status !== "DRAFT") throw forbidden("A published campaign can't be edited here.");
  return campaign;
}

// A brand picked from Veel's suggestions keeps its email private; the organizer only sees its name.
function brandEmail(
  brand: { role: string; invitedEmail: string | null; suggestedBusinessId: string | null },
  organizerEmail: string,
) {
  if (brand.role === CampaignBrandRole.ORGANIZER) return organizerEmail;
  return brand.suggestedBusinessId ? null : brand.invitedEmail;
}
