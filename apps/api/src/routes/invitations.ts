import type { FastifyInstance } from "fastify";
import { z } from "zod";

import {
  CampaignBrandRole,
  CampaignBrandStatus,
  CampaignStatus,
  InvitationStatus,
  prisma,
} from "@gc/db";
import { acceptInvitationSchema, invitationTokenSchema } from "@gc/shared";
import type { InvitationPreview } from "@gc/shared";

import { conflict, forbidden, notFound } from "../lib/errors";
import { hashInvitationToken } from "../lib/invitation-token";
import { requireBusiness } from "../lib/session";
import { recalculateMoney } from "../services/campaigns";

const tokenParams = z.object({ token: invitationTokenSchema });

const CLOSED_CAMPAIGN_STATUSES: CampaignStatus[] = [
  CampaignStatus.COMPLETED,
  CampaignStatus.EXPIRED,
  CampaignStatus.INACTIVE,
];

const findInvitation = (token: string) =>
  prisma.brandInvitation.findUnique({
    where: { tokenHash: hashInvitationToken(token) },
    include: {
      campaignBrand: {
        include: {
          campaign: {
            include: {
              brands: { include: { business: true }, orderBy: { createdAt: "asc" } },
              creators: true,
              videoRequirements: { orderBy: { position: "asc" }, take: 1 },
            },
          },
        },
      },
    },
  });

type InvitationWithCampaign = NonNullable<Awaited<ReturnType<typeof findInvitation>>>;

const isExpired = (invitation: InvitationWithCampaign) =>
  invitation.status === InvitationStatus.PENDING && invitation.expiresAt.getTime() <= Date.now();

const effectiveStatus = (invitation: InvitationWithCampaign) =>
  isExpired(invitation) ? InvitationStatus.EXPIRED : invitation.status;

async function loadInvitation(token: string) {
  const invitation = await findInvitation(token);
  if (!invitation) throw notFound("This invite link isn't valid.");
  return invitation;
}

// Accepting and declining are only for the brand the invite was sent to, so a forwarded link can't be used.
async function requireInvitedBrand(request: Parameters<typeof requireBusiness>[0], token: string) {
  const { user, business } = await requireBusiness(request);
  const invitation = await loadInvitation(token);
  if (user.email.toLowerCase() !== invitation.email.toLowerCase()) {
    throw forbidden(
      `This invite was sent to ${invitation.email}. Log in with that email to respond.`,
    );
  }
  if (isExpired(invitation))
    throw conflict("This invite has expired. Ask the brand that invited you to send a new one.");
  if (invitation.status !== InvitationStatus.PENDING)
    throw conflict("This invite has already been answered.");
  if (CLOSED_CAMPAIGN_STATUSES.includes(invitation.campaignBrand.campaign.status)) {
    throw conflict("This campaign has ended.");
  }
  return { user, business, invitation };
}

function toPreview(invitation: InvitationWithCampaign, hasAccount: boolean): InvitationPreview {
  const { campaignBrand } = invitation;
  const { campaign } = campaignBrand;
  const organizer = campaign.brands.find((brand) => brand.role === CampaignBrandRole.ORGANIZER);
  const otherBrandNames = campaign.brands
    .filter((brand) => brand.role === CampaignBrandRole.PARTNER && brand.id !== campaignBrand.id)
    .filter(
      (brand) =>
        brand.status === CampaignBrandStatus.INVITED ||
        brand.status === CampaignBrandStatus.ACCEPTED,
    )
    .map((brand) => brand.business?.name ?? brand.invitedName ?? "Another brand");
  const organizerName = organizer?.business?.name ?? "A brand on Veel";
  // The organizer's script is the campaign's video script; partners add theirs when they accept.
  const organizerScript = campaign.videoRequirements[0]?.script.trim() ?? "";
  const partnerScripts = campaign.brands
    .filter((brand) => brand.role === CampaignBrandRole.PARTNER && brand.id !== campaignBrand.id)
    .filter((brand) => brand.status === CampaignBrandStatus.ACCEPTED && brand.brief.trim() !== "")
    .map((brand) => ({
      brandName: brand.business?.name ?? brand.invitedName ?? "Another brand",
      script: brand.brief.trim(),
    }));
  const hostScripts = [
    ...(organizerScript ? [{ brandName: organizerName, script: organizerScript }] : []),
    ...partnerScripts,
  ];

  return {
    status: effectiveStatus(invitation),
    email: invitation.email,
    hasAccount,
    invitedName: campaignBrand.invitedName ?? "",
    expiresAt: invitation.expiresAt.toISOString(),
    campaign: {
      id: campaign.id,
      name: campaign.name,
      organizerName,
      description: campaign.description,
      endedAt: campaign.endedAt?.toISOString() ?? null,
      creatorCount: campaign.creators.length,
      totalFeeCents: campaign.totalFeeCents,
      shareCents: campaignBrand.shareCents,
      otherBrandNames,
      hostScripts,
    },
  };
}

export async function invitationRoutes(app: FastifyInstance) {
  // Public on purpose: the brand reads the invite before it has an account.
  app.get("/invitations/:token", async (request): Promise<{ invitation: InvitationPreview }> => {
    const { token } = tokenParams.parse(request.params);
    const invitation = await loadInvitation(token);
    // Only someone holding the emailed token learns this, and only for the email it was sent to.
    const account = await prisma.user.findUnique({
      where: { email: invitation.email.toLowerCase() },
      select: { id: true },
    });
    return { invitation: toPreview(invitation, account !== null) };
  });

  app.post("/invitations/:token/accept", async (request) => {
    const { token } = tokenParams.parse(request.params);
    const { brief } = acceptInvitationSchema.parse(request.body ?? {});
    const { user, business, invitation } = await requireInvitedBrand(request, token);
    const { campaign } = invitation.campaignBrand;

    if (campaign.brands.some((brand) => brand.businessId === business.id)) {
      throw conflict("Your brand is already part of this campaign.");
    }

    await prisma.$transaction(async (tx) => {
      // Only a still-pending invite flips, so two clicks or two tabs can't both accept it.
      const accepted = await tx.brandInvitation.updateMany({
        where: {
          id: invitation.id,
          status: InvitationStatus.PENDING,
          expiresAt: { gt: new Date() },
        },
        data: { status: InvitationStatus.ACCEPTED, respondedAt: new Date() },
      });
      if (accepted.count === 0) throw conflict("This invite has already been answered.");
      await tx.campaignBrand.update({
        where: { id: invitation.campaignBrandId },
        data: {
          businessId: business.id,
          status: CampaignBrandStatus.ACCEPTED,
          acceptedAt: new Date(),
          brief,
        },
      });
      await tx.activityLog.create({
        data: {
          campaignId: campaign.id,
          actorUserId: user.id,
          type: "BRAND_ACCEPTED",
          message: `${business.name} joined the campaign.`,
        },
      });
    });

    return { campaignId: campaign.id, status: InvitationStatus.ACCEPTED };
  });

  app.post("/invitations/:token/decline", async (request) => {
    const { token } = tokenParams.parse(request.params);
    const { user, business, invitation } = await requireInvitedBrand(request, token);
    const { campaign } = invitation.campaignBrand;

    await prisma.$transaction(async (tx) => {
      const declined = await tx.brandInvitation.updateMany({
        where: { id: invitation.id, status: InvitationStatus.PENDING },
        data: { status: InvitationStatus.DECLINED, respondedAt: new Date() },
      });
      if (declined.count === 0) throw conflict("This invite has already been answered.");
      await tx.campaignBrand.update({
        where: { id: invitation.campaignBrandId },
        data: { status: CampaignBrandStatus.DECLINED },
      });
      // A declined brand drops out of the split, so the organizer's share covers it until they replace it.
      await recalculateMoney(tx, campaign.id);
      await tx.activityLog.create({
        data: {
          campaignId: campaign.id,
          actorUserId: user.id,
          type: "BRAND_DECLINED",
          message: `${business.name} declined the invite.`,
        },
      });
    });

    return { campaignId: campaign.id, status: InvitationStatus.DECLINED };
  });
}
