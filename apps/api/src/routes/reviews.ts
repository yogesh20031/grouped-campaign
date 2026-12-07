import type { FastifyInstance } from "fastify";
import { z } from "zod";

import {
  CampaignCreatorStatus,
  PaymentStatus,
  prisma,
  SharePostStatus,
  VideoReviewAction,
} from "@gc/db";
import { rejectVideoSchema, requestRevisionSchema, shareVideoSchema } from "@gc/shared";
import type { VideoReview } from "@gc/shared";

import { conflict, forbidden } from "../lib/errors";
import { requireBusiness } from "../lib/session";
import type { VideoStorage } from "../lib/storage";
import {
  brandChargeCents,
  brandNameOf,
  loadVideoForBrand,
  payCreatorIfEveryonePaid,
  reviewState,
  toVideoReview,
} from "../services/video-review";
import type { ReviewVideo } from "../services/video-review";

const videoParams = z.object({ videoId: z.uuid() });

type Tx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

// A brand that joined after the upload has no review row yet; it gets one the first time it acts.
const myReviewOf = (tx: Tx, video: ReviewVideo, brandId: string) => {
  const latest = video.versions.at(-1);
  if (!latest) throw conflict("This video has no upload yet.");
  return tx.videoReview.upsert({
    where: {
      videoVersionId_campaignBrandId: { videoVersionId: latest.id, campaignBrandId: brandId },
    },
    create: { videoId: video.id, videoVersionId: latest.id, campaignBrandId: brandId },
    update: {},
  });
};

// Only a review still in the state the brand saw can change, so double clicks and two tabs can't
// approve twice or approve and reject the same version.
async function moveReview(
  tx: Tx,
  reviewId: string,
  from: VideoReviewAction,
  data: { action: VideoReviewAction; message?: string; reasons?: string[] },
) {
  const moved = await tx.videoReview.updateMany({ where: { id: reviewId, action: from }, data });
  if (moved.count === 0)
    throw conflict("This video was already reviewed. Refresh to see its status.");
}

export async function reviewRoutes(
  app: FastifyInstance,
  { storage }: { storage: VideoStorage | null },
) {
  const context = async (request: Parameters<typeof requireBusiness>[0]) => {
    const { videoId } = videoParams.parse(request.params);
    const { user, business } = await requireBusiness(request);
    const { video, membership } = await loadVideoForBrand(videoId, business.id);
    return { user, business, video, membership, state: reviewState(video, membership) };
  };

  const respond = async (videoId: string, businessId: string) => {
    const { video, membership } = await loadVideoForBrand(videoId, businessId);
    return { video: await toVideoReview(video, membership, storage) };
  };

  // The review screen's data: the latest version, every brand's decision, and which buttons this brand may use.
  app.get("/videos/:videoId/review", async (request): Promise<{ video: VideoReview }> => {
    const { video, membership } = await context(request);
    return { video: await toVideoReview(video, membership, storage) };
  });

  // Approving comes before paying. Each review step runs in one transaction with its activity log entry.
  app.post("/videos/:videoId/approve", async (request) => {
    const { user, business, video, membership, state } = await context(request);
    if (!state.canApprove) throw conflict("This video can't be approved right now.");

    await prisma.$transaction(async (tx) => {
      const review = await myReviewOf(tx, video, membership.id);
      // A brand that paid for an earlier version isn't charged again; its approval counts as paid.
      await moveReview(tx, review.id, VideoReviewAction.PENDING, {
        action: state.hasPaid ? VideoReviewAction.PAYMENT_COMPLETED : VideoReviewAction.ACCEPTED,
      });
      await tx.activityLog.create({
        data: {
          campaignId: video.campaignId,
          actorUserId: user.id,
          type: "VIDEO_APPROVED",
          message: `${brandNameOf(membership)} approved version ${state.latest?.version}.`,
        },
      });
    });
    if (state.hasPaid) await payCreatorIfEveryonePaid(video.id, user.id);
    return respond(video.id, business.id);
  });

  app.post("/videos/:videoId/pay", async (request) => {
    const { user, business, video, membership, state } = await context(request);
    if (!state.canPay) throw conflict("Approve the video before paying.");
    const amountCents = brandChargeCents(video, membership.id);

    await prisma.$transaction(async (tx) => {
      const review = await myReviewOf(tx, video, membership.id);
      await moveReview(tx, review.id, VideoReviewAction.ACCEPTED, {
        action: VideoReviewAction.PAYMENT_COMPLETED,
      });
      // Payments are mocked and succeed at once (see the design doc's payment flow); one per brand per video.
      await tx.payment.upsert({
        where: { videoId_campaignBrandId: { videoId: video.id, campaignBrandId: membership.id } },
        create: {
          campaignId: video.campaignId,
          videoId: video.id,
          campaignBrandId: membership.id,
          amountCents,
          status: PaymentStatus.SUCCEEDED,
          idempotencyKey: `${video.id}:${membership.id}`,
          paidAt: new Date(),
        },
        update: {},
      });
      await tx.activityLog.create({
        data: {
          campaignId: video.campaignId,
          actorUserId: user.id,
          type: "VIDEO_PAID",
          message: `${brandNameOf(membership)} paid its share for a video.`,
        },
      });
    });
    // The creator is paid only once every brand on the campaign has paid for this version.
    await payCreatorIfEveryonePaid(video.id, user.id);
    return respond(video.id, business.id);
  });

  app.post("/videos/:videoId/revision", async (request) => {
    const { message } = requestRevisionSchema.parse(request.body ?? {});
    const { user, business, video, membership, state } = await context(request);
    if (state.revisionLimitReached) throw conflict("Maximum revision request reached.");
    if (!state.canRequestRevision) throw conflict("You can't ask for a revision right now.");

    await prisma.$transaction(async (tx) => {
      const review = await myReviewOf(tx, video, membership.id);
      await moveReview(tx, review.id, VideoReviewAction.PENDING, {
        action: VideoReviewAction.REVISION,
        message,
      });
      await tx.activityLog.create({
        data: {
          campaignId: video.campaignId,
          actorUserId: user.id,
          type: "VIDEO_REVISION_REQUESTED",
          message: `${brandNameOf(membership)} asked for changes to version ${state.latest?.version}.`,
        },
      });
    });
    return respond(video.id, business.id);
  });

  app.post("/videos/:videoId/reject", async (request) => {
    const { reasons, otherReason } = rejectVideoSchema.parse(request.body ?? {});
    const { user, business, video, membership, state } = await context(request);
    if (!state.canReject) {
      throw conflict("This video can't be rejected once a brand has approved or paid for it.");
    }

    await prisma.$transaction(async (tx) => {
      const review = await myReviewOf(tx, video, membership.id);
      await moveReview(tx, review.id, VideoReviewAction.PENDING, {
        action: VideoReviewAction.REJECTED,
        reasons,
        message: reasons.includes("OTHERS") ? otherReason : "",
      });
      // One brand rejecting rejects this version for the whole group; the creator can upload a new one.
      await tx.campaignCreator.update({
        where: { id: video.campaignCreatorId },
        data: { status: CampaignCreatorStatus.REJECTED },
      });
      await tx.activityLog.create({
        data: {
          campaignId: video.campaignId,
          actorUserId: user.id,
          type: "VIDEO_REJECTED",
          message: `${brandNameOf(membership)} rejected version ${state.latest?.version}.`,
        },
      });
    });
    return respond(video.id, business.id);
  });

  // Posting is mocked: the posts are stored as posted. The plan is checked here too, not only in the UI.
  app.post("/videos/:videoId/share", async (request) => {
    const { posts } = shareVideoSchema.parse(request.body ?? {});
    const { user, business, video, membership, state } = await context(request);
    if (state.shareLocked) throw forbidden("Buy a plan to share videos to socials.");
    if (!state.canShare) throw conflict("Pay for the video before sharing it.");

    await prisma.$transaction(async (tx) => {
      await tx.sharePost.createMany({
        data: posts.map((post) => ({
          videoId: video.id,
          businessId: business.id,
          platform: post.platform,
          shareType: post.shareType,
          title: post.title,
          caption: post.caption,
          status: SharePostStatus.POSTED,
        })),
      });
      await tx.activityLog.create({
        data: {
          campaignId: video.campaignId,
          actorUserId: user.id,
          type: "VIDEO_SHARED",
          message: `${brandNameOf(membership)} shared a video to ${posts.map((post) => post.platform).join(", ")}.`,
        },
      });
    });
    return respond(video.id, business.id);
  });
}
