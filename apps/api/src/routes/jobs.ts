import type { FastifyInstance } from "fastify";
import { z } from "zod";

import {
  CampaignBrandRole,
  CampaignBrandStatus,
  CampaignCreatorStatus,
  CampaignStatus,
  prisma,
} from "@gc/db";
import { creatorJobAnswerSchema } from "@gc/shared";
import type { CreatorJob } from "@gc/shared";

import { conflict, notFound } from "../lib/errors";
import { requireCreator } from "../lib/session";

const jobParams = z.object({ jobId: z.uuid(), answer: creatorJobAnswerSchema });

const OPEN_CAMPAIGN_STATUSES: CampaignStatus[] = [CampaignStatus.SCHEDULED, CampaignStatus.ACTIVE];

const jobInclude = {
  campaign: {
    include: {
      brands: { include: { business: true }, orderBy: { createdAt: "asc" } },
      videoRequirements: { orderBy: { position: "asc" }, take: 1 },
    },
  },
} as const;

const findJobs = (creatorUserId: string) =>
  prisma.campaignCreator.findMany({
    // Drafts stay private to the brand until it launches the campaign.
    where: { creatorUserId, campaign: { status: { not: CampaignStatus.DRAFT } } },
    include: jobInclude,
    orderBy: { createdAt: "desc" },
  });

type JobRow = Awaited<ReturnType<typeof findJobs>>[number];

function toJob(row: JobRow): CreatorJob {
  const { campaign } = row;
  // Brands that declined or never answered aren't part of the video, so the creator doesn't see them.
  const hosts = campaign.brands.filter(
    (brand) =>
      brand.role === CampaignBrandRole.ORGANIZER || brand.status === CampaignBrandStatus.ACCEPTED,
  );
  const nameOf = (brand: (typeof hosts)[number]) =>
    brand.business?.name ?? brand.invitedName ?? "A brand on Veel";
  const scriptOf = (brand: (typeof hosts)[number]) =>
    brand.role === CampaignBrandRole.ORGANIZER
      ? (campaign.videoRequirements[0]?.script ?? "")
      : brand.brief;

  return {
    id: row.id,
    campaignId: campaign.id,
    campaignName: campaign.name,
    description: campaign.description,
    status: row.status,
    campaignStatus: campaign.status,
    rewardCents: row.rewardCents,
    endedAt: campaign.endedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
    isGrouped: campaign.isGrouped,
    brandNames: hosts.map(nameOf),
    videoScripts: hosts
      .map((brand) => ({ brandName: nameOf(brand), script: scriptOf(brand).trim() }))
      .filter((entry) => entry.script !== ""),
  };
}

export async function jobRoutes(app: FastifyInstance) {
  app.get("/creator/jobs", async (request): Promise<{ jobs: CreatorJob[] }> => {
    const { user } = await requireCreator(request);
    return { jobs: (await findJobs(user.id)).map(toJob) };
  });

  app.post("/creator/jobs/:jobId/:answer", async (request): Promise<{ job: CreatorJob }> => {
    const { jobId, answer } = jobParams.parse(request.params);
    const { user, creator } = await requireCreator(request);

    const job = await prisma.campaignCreator.findFirst({
      where: {
        id: jobId,
        creatorUserId: user.id,
        campaign: { status: { not: CampaignStatus.DRAFT } },
      },
      include: { campaign: true },
    });
    if (!job) throw notFound("This job isn't available.");
    if (!OPEN_CAMPAIGN_STATUSES.includes(job.campaign.status))
      throw conflict("This campaign has ended.");

    const status =
      answer === "accept" ? CampaignCreatorStatus.ACTIVE : CampaignCreatorStatus.DECLINED;
    await prisma.$transaction(async (tx) => {
      // Only a job still waiting for an answer changes, so a double click can't accept and then decline.
      const answered = await tx.campaignCreator.updateMany({
        where: { id: job.id, status: CampaignCreatorStatus.NEW },
        data: { status, ...(answer === "accept" ? { acceptedAt: new Date() } : {}) },
      });
      if (answered.count === 0) throw conflict("You've already answered this job.");
      await tx.activityLog.create({
        data: {
          campaignId: job.campaignId,
          actorUserId: user.id,
          type: answer === "accept" ? "CREATOR_ACCEPTED" : "CREATOR_DECLINED",
          message:
            answer === "accept"
              ? `${creator.displayName} accepted the job.`
              : `${creator.displayName} declined the job.`,
        },
      });
    });

    const updated = await prisma.campaignCreator.findUniqueOrThrow({
      where: { id: job.id },
      include: jobInclude,
    });
    return { job: toJob(updated) };
  });
}
