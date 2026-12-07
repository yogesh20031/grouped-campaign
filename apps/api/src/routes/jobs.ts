import { randomUUID } from "node:crypto";

import type { FastifyInstance } from "fastify";
import { z } from "zod";

import {
  CampaignBrandRole,
  CampaignBrandStatus,
  CampaignCreatorStatus,
  CampaignStatus,
  prisma,
  UploadStatus,
  VideoReviewAction,
} from "@gc/db";
import type { Prisma } from "@gc/db";
import {
  creatorJobAnswerSchema,
  promotionDetailsSchema,
  rejectionReasonLabel,
  startVideoUploadSchema,
  VIDEO_EXTENSIONS,
} from "@gc/shared";
import type { CreatorJob, JobVideo, VideoUploadTicket } from "@gc/shared";

import { conflict, notFound } from "../lib/errors";
import { requireCreator } from "../lib/session";
import type { VideoStorage } from "../lib/storage";
import { brandNameOf, isReviewingBrand } from "../services/video-review";

const answerParams = z.object({ jobId: z.uuid(), answer: creatorJobAnswerSchema });
const jobParams = z.object({ jobId: z.uuid() });
const versionParams = z.object({ jobId: z.uuid(), versionId: z.uuid() });

const OPEN_CAMPAIGN_STATUSES: CampaignStatus[] = [CampaignStatus.SCHEDULED, CampaignStatus.ACTIVE];
const WORKING_STATUSES: CampaignCreatorStatus[] = [
  CampaignCreatorStatus.ACTIVE,
  CampaignCreatorStatus.IN_PROGRESS,
  CampaignCreatorStatus.REJECTED,
];
const REUPLOAD_STATUSES: JobVideo["reviewStatus"][] = ["REVISION", "REJECTED"];

const jobInclude = {
  campaign: {
    include: {
      brands: { include: { business: true }, orderBy: { createdAt: "asc" } },
      videoRequirements: { orderBy: { position: "asc" }, take: 1 },
    },
  },
  video: {
    include: {
      versions: {
        where: { uploadStatus: UploadStatus.UPLOADED },
        orderBy: { version: "desc" },
        take: 1,
      },
      reviews: { include: { videoVersion: true, campaignBrand: { include: { business: true } } } },
      payout: true,
    },
  },
} as const;

// Drafts stay private to the brand until it launches the campaign. A grouped campaign also waits
// until every invited brand has answered, so the creator never films for a group that isn't settled.
const visibleCampaign = {
  status: { not: CampaignStatus.DRAFT },
  OR: [
    { isGrouped: false },
    {
      brands: {
        none: { role: CampaignBrandRole.PARTNER, status: CampaignBrandStatus.INVITED },
      },
    },
  ],
} satisfies Prisma.CampaignWhereInput;

const findJobs = (creatorUserId: string) =>
  prisma.campaignCreator.findMany({
    where: { creatorUserId, campaign: visibleCampaign },
    include: jobInclude,
    orderBy: { createdAt: "desc" },
  });

const findJob = (jobId: string, creatorUserId: string) =>
  prisma.campaignCreator.findFirst({
    where: { id: jobId, creatorUserId, campaign: visibleCampaign },
    include: jobInclude,
  });

type JobRow = Awaited<ReturnType<typeof findJobs>>[number];
type Brand = JobRow["campaign"]["brands"][number];
type LatestVideo = Omit<JobVideo, "playbackUrl"> & { storageKey: string };

const reviewingBrands = (brands: Brand[]) => brands.filter(isReviewingBrand);

const APPROVED_ACTIONS: VideoReviewAction[] = [
  VideoReviewAction.ACCEPTED,
  VideoReviewAction.PAYMENT_COMPLETED,
];

function reviewStatusOf(
  reviews: { action: VideoReviewAction }[],
  paid: boolean,
): JobVideo["reviewStatus"] {
  if (reviews.some((review) => review.action === VideoReviewAction.REJECTED)) return "REJECTED";
  if (reviews.some((review) => review.action === VideoReviewAction.REVISION)) return "REVISION";
  if (paid) return "PAID";
  const approved =
    reviews.length > 0 && reviews.every((review) => APPROVED_ACTIONS.includes(review.action));
  return approved ? "APPROVED" : "PENDING";
}

function latestVideo(row: JobRow): LatestVideo | null {
  const { video } = row;
  const latest = video?.versions[0];
  if (!video || !latest) return null;

  const reviews = video.reviews.filter((review) => review.videoVersion.version === latest.version);
  const revisions = reviews.filter((review) => review.action === VideoReviewAction.REVISION);
  const rejected = reviews.find((review) => review.action === VideoReviewAction.REJECTED);

  return {
    version: latest.version,
    fileName: latest.fileName,
    submittedAt: latest.uploadedAt?.toISOString() ?? null,
    reviewStatus: reviewStatusOf(reviews, video.payout !== null),
    revisionNotes: revisions.map((review) => ({
      brandName: brandNameOf(review.campaignBrand),
      message: review.message,
    })),
    rejection: rejected
      ? {
          brandName: brandNameOf(rejected.campaignBrand),
          reasons: rejected.reasons.map(rejectionReasonLabel),
          message: rejected.message,
        }
      : null,
    paidCents: video.payout?.netCents ?? null,
    storageKey: latest.storageKey,
  };
}

async function toJob(row: JobRow, storage: VideoStorage | null): Promise<CreatorJob> {
  const { campaign } = row;
  const hosts = reviewingBrands(campaign.brands);
  const requirement = campaign.videoRequirements[0];
  const scriptOf = (brand: Brand) =>
    brand.role === CampaignBrandRole.ORGANIZER ? (requirement?.script ?? "") : brand.brief;

  const latest = latestVideo(row);
  const video = latest
    ? {
        version: latest.version,
        fileName: latest.fileName,
        submittedAt: latest.submittedAt,
        reviewStatus: latest.reviewStatus,
        revisionNotes: latest.revisionNotes,
        rejection: latest.rejection,
        paidCents: latest.paidCents,
        playbackUrl: storage ? await storage.downloadUrl(latest.storageKey) : null,
      }
    : null;

  // A creator uploads once after accepting, and again when a brand asks for a revision or rejects it.
  const canUpload =
    WORKING_STATUSES.includes(row.status) &&
    OPEN_CAMPAIGN_STATUSES.includes(campaign.status) &&
    (video === null || REUPLOAD_STATUSES.includes(video.reviewStatus));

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
    brandNames: hosts.map(brandNameOf),
    videoScripts: hosts
      .map((brand) => ({ brandName: brandNameOf(brand), script: scriptOf(brand).trim() }))
      .filter((entry) => entry.script !== ""),
    participationType: campaign.participationType,
    promotionType: campaign.campaignPromotionType,
    promotionDetails: promotionDetailsSchema.safeParse(campaign.promotionDetails).data ?? null,
    videoRequirement: {
      campaignVideoType: requirement?.campaignVideoType ?? null,
      videoOrientationType: requirement?.videoOrientationType ?? null,
      videoDurationType: requirement?.videoDurationType ?? null,
      videoQualityType: requirement?.videoQualityType ?? null,
    },
    usageRights: {
      contentOwnershipType: campaign.contentOwnershipType,
      businessUsageRightTypes: campaign.businessUsageRightTypes,
      usageDurationType: campaign.usageDurationType,
    },
    video,
    canUpload,
  };
}

export async function jobRoutes(
  app: FastifyInstance,
  { storage }: { storage: VideoStorage | null },
) {
  const jobFor = async (jobId: string, creatorUserId: string) => {
    const row = await findJob(jobId, creatorUserId);
    if (!row) throw notFound("This job isn't available.");
    return row;
  };

  app.get("/creator/jobs", async (request) => {
    const { user } = await requireCreator(request);
    const rows = await findJobs(user.id);
    return {
      jobs: await Promise.all(rows.map((row) => toJob(row, storage))),
      uploadsEnabled: storage !== null,
    };
  });

  app.get("/creator/jobs/:jobId", async (request) => {
    const { jobId } = jobParams.parse(request.params);
    const { user } = await requireCreator(request);
    const row = await jobFor(jobId, user.id);
    return { job: await toJob(row, storage), uploadsEnabled: storage !== null };
  });

  // Step 1 of an upload: reserves the next version number and returns a signed link the browser
  // sends the file to directly. Step 2 is the "complete" route below, called once the file is up.
  app.post("/creator/jobs/:jobId/videos", async (request): Promise<VideoUploadTicket> => {
    const { jobId } = jobParams.parse(request.params);
    const input = startVideoUploadSchema.parse(request.body ?? {});
    const { user } = await requireCreator(request);
    if (!storage) throw conflict("Video uploads aren't switched on yet.");

    const row = await jobFor(jobId, user.id);
    const job = await toJob(row, null);
    if (!job.canUpload) {
      throw conflict(
        job.video?.reviewStatus === "PENDING"
          ? "Your video is waiting for review. You can upload again if a brand asks for changes."
          : "You can't upload a video for this job.",
      );
    }

    const ticket = await prisma.$transaction(async (tx) => {
      const video = await tx.campaignVideo.upsert({
        where: { campaignCreatorId: row.id },
        create: { campaignId: row.campaignId, campaignCreatorId: row.id },
        update: {},
      });
      // An upload that was started but never finished gives its version number to this one.
      await tx.videoVersion.deleteMany({
        where: { videoId: video.id, uploadStatus: UploadStatus.PENDING },
      });
      const version = video.currentVersion + 1;
      const extension = VIDEO_EXTENSIONS[input.mimeType];
      const storageKey = `campaigns/${row.campaignId}/videos/${video.id}/v${version}-${randomUUID()}.${extension}`;
      const created = await tx.videoVersion.create({
        data: {
          videoId: video.id,
          version,
          storageKey,
          fileName: input.fileName,
          sizeBytes: input.sizeBytes,
          mimeType: input.mimeType,
        },
      });
      return { versionId: created.id, version, storageKey };
    });

    return {
      versionId: ticket.versionId,
      version: ticket.version,
      uploadUrl: await storage.uploadUrl(ticket.storageKey),
    };
  });

  app.post("/creator/jobs/:jobId/videos/:versionId/complete", async (request) => {
    const { jobId, versionId } = versionParams.parse(request.params);
    const { user, creator } = await requireCreator(request);
    if (!storage) throw conflict("Video uploads aren't switched on yet.");

    const row = await jobFor(jobId, user.id);
    const version = await prisma.videoVersion.findFirst({
      where: { id: versionId, video: { campaignCreatorId: row.id } },
    });
    if (!version) throw notFound("This upload isn't available.");
    if (version.uploadStatus === UploadStatus.UPLOADED) {
      return { job: await toJob(row, storage) };
    }

    // Trust what landed in storage, not what the browser said it sent.
    const sizeBytes = await storage.sizeOf(version.storageKey);
    if (sizeBytes === null || sizeBytes === 0) {
      throw conflict("We couldn't find your video. Please upload it again.");
    }

    await prisma.$transaction(async (tx) => {
      const finished = await tx.videoVersion.updateMany({
        where: { id: version.id, uploadStatus: UploadStatus.PENDING },
        data: { uploadStatus: UploadStatus.UPLOADED, sizeBytes, uploadedAt: new Date() },
      });
      if (finished.count === 0) return;
      await tx.campaignVideo.update({
        where: { id: version.videoId },
        data: { currentVersion: version.version },
      });
      await tx.videoReview.createMany({
        data: reviewingBrands(row.campaign.brands).map((brand) => ({
          videoId: version.videoId,
          videoVersionId: version.id,
          campaignBrandId: brand.id,
        })),
        skipDuplicates: true,
      });
      await tx.campaignCreator.update({
        where: { id: row.id },
        data: { status: CampaignCreatorStatus.IN_PROGRESS },
      });
      await tx.activityLog.create({
        data: {
          campaignId: row.campaignId,
          actorUserId: user.id,
          type: "VIDEO_SUBMITTED",
          message: `${creator.displayName} submitted version ${version.version} of their video.`,
        },
      });
    });

    return { job: await toJob(await jobFor(jobId, user.id), storage) };
  });

  app.post("/creator/jobs/:jobId/:answer", async (request) => {
    const { jobId, answer } = answerParams.parse(request.params);
    const { user, creator } = await requireCreator(request);

    const job = await jobFor(jobId, user.id);
    if (!OPEN_CAMPAIGN_STATUSES.includes(job.campaign.status)) {
      throw conflict("This campaign has ended.");
    }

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

    return { job: await toJob(await jobFor(jobId, user.id), storage) };
  });
}
