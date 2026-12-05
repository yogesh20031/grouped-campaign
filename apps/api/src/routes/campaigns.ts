import type { FastifyBaseLogger, FastifyInstance } from "fastify";
import { z } from "zod";

import {
  CampaignBrandRole,
  CampaignBrandStatus,
  CampaignStatus,
  prisma,
  Prisma,
  RewardPaymentType,
  UploadStatus,
  UserRole,
  VideoReviewAction,
} from "@gc/db";
import {
  basicsStepSchema,
  CampaignPromotionType,
  creatorPreferencesStepSchema,
  invitedBrandsStepSchema,
  publishSchema,
  rewardsStepSchema,
  videoPreferencesStepSchema,
  WIZARD_STEPS,
} from "@gc/shared";
import type { CampaignSummary, CampaignVideoStatus, CampaignVideoView } from "@gc/shared";

import { invitationEmail } from "../lib/emails";
import { AppError, conflict } from "../lib/errors";
import { newInvitationToken } from "../lib/invitation-token";
import type { Mailer } from "../lib/mailer";
import { requireBusiness } from "../lib/session";
import type { VideoStorage } from "../lib/storage";
import {
  activeInvitedBrands,
  loadCampaign,
  recalculateMoney,
  requireCampaignMember,
  requireOrganizerDraft,
  serializeCampaign,
} from "../services/campaigns";

const idParams = z.object({ id: z.uuid() });

const validation = (message: string, fields: Record<string, string> = {}) =>
  new AppError(400, "VALIDATION", message, fields);

const CARD_CREATOR_AVATARS = 5;

const reviewStatus = (action: VideoReviewAction | undefined): CampaignVideoStatus => {
  if (action === VideoReviewAction.ACCEPTED || action === VideoReviewAction.PAYMENT_COMPLETED)
    return "APPROVED";
  if (action === VideoReviewAction.REVISION) return "REVISION";
  return "PENDING";
};

type CampaignRouteOptions = { mailer: Mailer; webUrl: string; storage: VideoStorage | null };

type PendingInvite = { campaignBrandId: string; email: string; name: string; token: string };

export async function campaignRoutes(
  app: FastifyInstance,
  { mailer, webUrl, storage }: CampaignRouteOptions,
) {
  const respond = async (id: string) => ({ campaign: serializeCampaign(await loadCampaign(id)) });

  app.post("/campaigns", async (request, reply) => {
    const { business } = await requireBusiness(request);
    const campaign = await prisma.campaign.create({
      data: {
        organizerBusinessId: business.id,
        brands: {
          create: {
            businessId: business.id,
            role: CampaignBrandRole.ORGANIZER,
            status: CampaignBrandStatus.ACCEPTED,
            acceptedAt: new Date(),
          },
        },
        videoRequirements: { create: {} },
      },
    });
    return reply.code(201).send(await respond(campaign.id));
  });

  app.get("/campaigns", async (request): Promise<{ campaigns: CampaignSummary[] }> => {
    const { business } = await requireBusiness(request);
    const memberships = await prisma.campaignBrand.findMany({
      where: { businessId: business.id },
      include: {
        campaign: {
          include: {
            _count: { select: { creators: true, videos: true } },
            brands: true,
            creators: {
              orderBy: { createdAt: "asc" },
              take: CARD_CREATOR_AVATARS,
              include: { creator: { include: { creatorProfile: true } } },
            },
          },
        },
      },
      orderBy: { campaign: { updatedAt: "desc" } },
    });
    return {
      campaigns: memberships.map(({ campaign, role }) => ({
        id: campaign.id,
        name: campaign.name,
        status: campaign.status,
        campaignType: campaign.campaignType,
        isGrouped: campaign.isGrouped,
        role,
        totalFeeCents: campaign.totalFeeCents,
        creatorCount: campaign._count.creators,
        brandCount: campaign.brands.filter(
          (brand) =>
            brand.status === CampaignBrandStatus.ACCEPTED ||
            brand.status === CampaignBrandStatus.INVITED,
        ).length,
        videoCount: campaign._count.videos,
        creators: campaign.creators.map(({ creator }) => ({
          name: creator.creatorProfile?.displayName ?? creator.fullName,
          avatarUrl: creator.creatorProfile?.avatarUrl ?? null,
        })),
        startDate: (campaign.startDate ?? campaign.publishedAt)?.toISOString() ?? null,
        endedAt: campaign.endedAt?.toISOString() ?? null,
        createdAt: campaign.createdAt.toISOString(),
        updatedAt: campaign.updatedAt.toISOString(),
      })),
    };
  });

  app.get("/campaigns/:id/videos", async (request): Promise<{ videos: CampaignVideoView[] }> => {
    const { business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    const { membership } = await requireCampaignMember(id, business.id);

    const videos = await prisma.campaignVideo.findMany({
      where: { campaignId: id, currentVersion: { gt: 0 } },
      orderBy: { createdAt: "desc" },
      include: {
        campaignCreator: { include: { creator: { include: { creatorProfile: true } } } },
        versions: {
          where: { uploadStatus: UploadStatus.UPLOADED },
          orderBy: { version: "desc" },
          take: 1,
        },
        reviews: { where: { campaignBrandId: membership.id }, include: { videoVersion: true } },
      },
    });

    return {
      videos: await Promise.all(
        videos.map(async (video) => {
          const latest = video.versions[0];
          const review = video.reviews.find(
            (item) => item.videoVersion.version === video.currentVersion,
          );
          const { creator } = video.campaignCreator;
          return {
            id: video.id,
            creatorName: creator.creatorProfile?.displayName ?? creator.fullName,
            creatorAvatarUrl: creator.creatorProfile?.avatarUrl ?? null,
            fileName: latest?.fileName ?? "",
            version: video.currentVersion,
            status: reviewStatus(review?.action),
            submittedAt: latest?.uploadedAt?.toISOString() ?? null,
            playbackUrl: latest && storage ? await storage.downloadUrl(latest.storageKey) : null,
          };
        }),
      ),
    };
  });

  // Only an unpublished campaign can be deleted, and only by the brand that made it (merope does the same).
  app.delete("/campaigns/:id", async (request, reply) => {
    const { business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    await requireOrganizerDraft(id, business.id);
    const deleted = await prisma.campaign.deleteMany({
      where: { id, status: CampaignStatus.DRAFT },
    });
    if (deleted.count === 0) throw conflict("This campaign is already published.");
    return reply.code(204).send();
  });

  app.get("/campaigns/:id", async (request) => {
    const { business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    const { campaign } = await requireCampaignMember(id, business.id);
    return { campaign: serializeCampaign(campaign) };
  });

  app.patch("/campaigns/:id/basics", async (request) => {
    const { business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    const { brief, endedAt, promotionDetails, ...basics } = basicsStepSchema.parse(request.body);
    await requireOrganizerDraft(id, business.id);

    await prisma.$transaction(async (tx) => {
      await tx.campaign.update({
        where: { id },
        data: {
          ...basics,
          // In-store details aren't collected yet, so only the two URL types keep theirs.
          promotionDetails:
            promotionDetails &&
            basics.campaignPromotionType !== CampaignPromotionType.IN_STORE_EXPERIENCE
              ? promotionDetails
              : Prisma.DbNull,
          endedAt: endedAt ? new Date(endedAt) : null,
          lastSavedStep: WIZARD_STEPS.BASICS,
        },
      });
      await tx.campaignBrand.updateMany({
        where: { campaignId: id, role: CampaignBrandRole.ORGANIZER },
        data: { brief },
      });
      // Turning the grouped switch off removes the invited brands (SYSTEM_DESIGN.md §3).
      if (!basics.isGrouped) {
        await tx.campaignBrand.deleteMany({
          where: { campaignId: id, role: CampaignBrandRole.PARTNER },
        });
      }
      await recalculateMoney(tx, id);
    });
    return respond(id);
  });

  app.patch("/campaigns/:id/video-preferences", async (request) => {
    const { business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    const input = videoPreferencesStepSchema.parse(request.body);
    const campaign = await requireOrganizerDraft(id, business.id);

    const requirement = campaign.videoRequirements[0];
    await prisma.$transaction([
      requirement
        ? prisma.campaignVideoRequirement.update({ where: { id: requirement.id }, data: input })
        : prisma.campaignVideoRequirement.create({ data: { ...input, campaignId: id } }),
      prisma.campaign.update({
        where: { id },
        data: { lastSavedStep: WIZARD_STEPS.VIDEO_PREFERENCES },
      }),
    ]);
    return respond(id);
  });

  app.patch("/campaigns/:id/creator-preferences", async (request) => {
    const { business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    const { creatorUserIds } = creatorPreferencesStepSchema.parse(request.body);
    const campaign = await requireOrganizerDraft(id, business.id);

    const wanted = [...new Set(creatorUserIds)];
    const found = await prisma.user.count({
      where: { id: { in: wanted }, role: UserRole.CREATOR },
    });
    if (found !== wanted.length) throw validation("One of the selected creators no longer exists.");

    const current = campaign.creators.map((creator) => creator.creatorUserId);
    const added = wanted.filter((creatorUserId) => !current.includes(creatorUserId));

    await prisma.$transaction(async (tx) => {
      await tx.campaignCreator.deleteMany({
        where: { campaignId: id, creatorUserId: { notIn: wanted } },
      });
      await tx.campaignCreator.createMany({
        data: added.map((creatorUserId) => ({ campaignId: id, creatorUserId })),
      });
      await tx.campaign.update({
        where: { id },
        data: { lastSavedStep: WIZARD_STEPS.CREATOR_PREFERENCES },
      });
      await recalculateMoney(tx, id);
    });
    return respond(id);
  });

  app.patch("/campaigns/:id/brands", async (request) => {
    const { user, business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    const { brands } = invitedBrandsStepSchema.parse(request.body);
    const campaign = await requireOrganizerDraft(id, business.id);

    if (!campaign.isGrouped) {
      throw validation("Turn on “Make this a grouped campaign” before inviting brands.");
    }
    if (brands.some((brand) => brand.email === user.email)) {
      throw validation("You can't invite yourself.", {
        brands: "You can't invite your own email.",
      });
    }

    const emails = brands.map((brand) => brand.email);
    const existing = campaign.brands.filter((brand) => brand.role === CampaignBrandRole.PARTNER);

    await prisma.$transaction(async (tx) => {
      await tx.campaignBrand.deleteMany({
        where: { campaignId: id, role: CampaignBrandRole.PARTNER, invitedEmail: { notIn: emails } },
      });
      for (const brand of brands) {
        const match = existing.find((row) => row.invitedEmail === brand.email);
        if (match) {
          await tx.campaignBrand.update({
            where: { id: match.id },
            data: { invitedName: brand.name },
          });
        } else {
          await tx.campaignBrand.create({
            data: {
              campaignId: id,
              role: CampaignBrandRole.PARTNER,
              status: CampaignBrandStatus.INVITED,
              invitedName: brand.name,
              invitedEmail: brand.email,
            },
          });
        }
      }
      await tx.campaign.update({
        where: { id },
        data: { lastSavedStep: WIZARD_STEPS.INVITE_BRANDS },
      });
      await recalculateMoney(tx, id);
    });
    return respond(id);
  });

  app.patch("/campaigns/:id/rewards", async (request) => {
    const { business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    const input = rewardsStepSchema.parse(request.body);
    const campaign = await requireOrganizerDraft(id, business.id);

    const isCustom = input.paymentType === "Custom";
    await prisma.$transaction(async (tx) => {
      await tx.campaign.update({
        where: { id },
        data: {
          paymentType: isCustom ? RewardPaymentType.CUSTOM : RewardPaymentType.FIXED,
          fixedRewardCents: input.fixedRewardCents,
          splitMode: input.splitMode,
          organizerShareCents: input.organizerShareCents,
          lastSavedStep: WIZARD_STEPS.REWARDS,
        },
      });
      if (isCustom) {
        for (const creator of campaign.creators) {
          const rewardCents = input.customRewardCents[creator.creatorUserId];
          if (rewardCents === undefined) continue;
          await tx.campaignCreator.update({ where: { id: creator.id }, data: { rewardCents } });
        }
      }
      await recalculateMoney(tx, id);
    });
    return respond(id);
  });

  app.post("/campaigns/:id/publish", async (request) => {
    const { user, business } = await requireBusiness(request);
    const { id } = idParams.parse(request.params);
    const input = publishSchema.parse(request.body);
    const campaign = await requireOrganizerDraft(id, business.id);

    const missing = serializeCampaign(campaign).missingFields;
    if (missing.length > 0) {
      throw validation(
        "Complete the missing fields before publishing.",
        Object.fromEntries(missing.map((field) => [field.label, field.step])),
      );
    }
    if (campaign.isGrouped && activeInvitedBrands(campaign).length === 0) {
      throw validation("Invite at least one brand to publish a grouped campaign.");
    }

    const isScheduled = input.launchType === "scheduled";
    const startDate = isScheduled && input.startDate ? new Date(input.startDate) : null;
    if (isScheduled && (!startDate || startDate.getTime() <= Date.now())) {
      throw validation("Scheduled time must be in the future", {
        startDate: "Pick a time in the future.",
      });
    }

    const invites = await prisma.$transaction(async (tx) => {
      // The status check inside the update stops two publish clicks from both going through.
      const published = await tx.campaign.updateMany({
        where: { id, status: CampaignStatus.DRAFT },
        data: {
          name: input.name,
          launchType: input.launchType,
          startDate,
          timezone: input.timezone,
          contentDueBy: input.contentDueBy,
          participationType: input.participationType,
          status: isScheduled ? CampaignStatus.SCHEDULED : CampaignStatus.ACTIVE,
          publishedAt: new Date(),
          lastSavedStep: WIZARD_STEPS.PREVIEW,
        },
      });
      if (published.count === 0) throw conflict("This campaign is already published.");
      await recalculateMoney(tx, id);
      await tx.activityLog.create({
        data: {
          campaignId: id,
          actorUserId: user.id,
          type: "CAMPAIGN_PUBLISHED",
          message: `${business.name} published “${input.name}”.`,
        },
      });

      const created: PendingInvite[] = [];
      for (const brand of campaign.isGrouped ? activeInvitedBrands(campaign) : []) {
        if (!brand.invitedEmail) continue;
        const { token, tokenHash, expiresAt } = newInvitationToken();
        await tx.brandInvitation.create({
          data: { campaignBrandId: brand.id, email: brand.invitedEmail, tokenHash, expiresAt },
        });
        await tx.activityLog.create({
          data: {
            campaignId: id,
            actorUserId: user.id,
            type: "BRAND_INVITED",
            message: `${business.name} invited ${brand.invitedName ?? brand.invitedEmail}.`,
          },
        });
        created.push({
          campaignBrandId: brand.id,
          email: brand.invitedEmail,
          name: brand.invitedName ?? brand.invitedEmail,
          token,
        });
      }
      return created;
    });

    const published = await loadCampaign(id);
    await sendInvitations(published, invites, business.name, request.log);
    return { campaign: serializeCampaign(published) };
  });

  // Emails go out after the transaction commits, so a slow or failing email service never undoes a publish.
  async function sendInvitations(
    campaign: Awaited<ReturnType<typeof loadCampaign>>,
    invites: PendingInvite[],
    organizerName: string,
    log: FastifyBaseLogger,
  ) {
    const results = await Promise.allSettled(
      invites.map((invite) =>
        mailer.send(
          invitationEmail({
            to: invite.email,
            brandName: invite.name,
            organizerName,
            campaignName: campaign.name,
            creatorCount: campaign.creators.length,
            shareCents:
              campaign.brands.find((brand) => brand.id === invite.campaignBrandId)?.shareCents ?? 0,
            link: `${webUrl}/invitation/${invite.token}`,
          }),
        ),
      ),
    );
    results.forEach((result, index) => {
      if (result.status === "rejected") {
        log.error({ err: result.reason, to: invites[index]?.email }, "Invite email failed to send");
      }
    });
  }
}
