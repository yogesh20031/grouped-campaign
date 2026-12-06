import {
  CampaignBrandRole,
  CampaignBrandStatus,
  CampaignCreatorStatus,
  PaymentStatus,
  PayoutStatus,
  Prisma,
  prisma,
  UploadStatus,
  VideoReviewAction,
} from "@gc/db";
import {
  canSharePlan,
  creatorPayout,
  MAX_REVISION_REQUESTS,
  rejectionReasonLabel,
  sumCents,
  videoCharges,
} from "@gc/shared";
import type { CampaignVideoStatus, VideoReview, VideoReviewStatus } from "@gc/shared";

import { notFound } from "../lib/errors";
import type { VideoStorage } from "../lib/storage";

export const reviewVideoInclude = {
  campaign: {
    include: { brands: { include: { business: true }, orderBy: { createdAt: "asc" } } },
  },
  campaignCreator: { include: { creator: { include: { creatorProfile: true } } } },
  versions: { where: { uploadStatus: UploadStatus.UPLOADED }, orderBy: { version: "asc" } },
  reviews: { include: { videoVersion: true }, orderBy: { updatedAt: "asc" } },
  payments: true,
  payout: true,
  sharePosts: { orderBy: { createdAt: "asc" } },
} as const;

export type ReviewVideo = Prisma.CampaignVideoGetPayload<{ include: typeof reviewVideoInclude }>;
type Brand = ReviewVideo["campaign"]["brands"][number];

type BrandLike = {
  role: CampaignBrandRole;
  status: CampaignBrandStatus;
  business: { name: string } | null;
  invitedName: string | null;
};

// The organizer and every partner that joined review and pay for each video; the rest aren't part of it.
export const isReviewingBrand = (brand: BrandLike) =>
  brand.role === CampaignBrandRole.ORGANIZER || brand.status === CampaignBrandStatus.ACCEPTED;

export const brandNameOf = (brand: Pick<BrandLike, "business" | "invitedName">) =>
  brand.business?.name ?? brand.invitedName ?? "A brand on Veel";

// The organizer shares the campaign's videos; an invited brand can only once it has a paid plan.
type ReviewingBrand = {
  id: string;
  role: CampaignBrandRole;
  business: { planType: string } | null;
};

const mayShare = (brand: ReviewingBrand) =>
  brand.role === CampaignBrandRole.ORGANIZER || canSharePlan(brand.business?.planType ?? "FREE");

const STATUS_OF_ACTION: Record<VideoReviewAction, VideoReviewStatus> = {
  PENDING: "PENDING",
  ACCEPTED: "APPROVED",
  PAYMENT_COMPLETED: "PAID",
  REVISION: "REVISION",
  REJECTED: "REJECTED",
};

export function reviewState(video: ReviewVideo, brand: ReviewingBrand) {
  const brandId = brand.id;
  const latest = video.versions.at(-1) ?? null;
  const current = latest
    ? video.reviews.filter((review) => review.videoVersionId === latest.id)
    : [];
  const actionOf = (id: string) =>
    current.find((review) => review.campaignBrandId === id)?.action ?? VideoReviewAction.PENDING;
  const brandStatus = (id: string) => STATUS_OF_ACTION[actionOf(id)];

  const rejectedReview = current.find((review) => review.action === VideoReviewAction.REJECTED);
  const revisionRequested = current.some((review) => review.action === VideoReviewAction.REVISION);
  const mine = actionOf(brandId);
  const hasPaid = video.payments.some(
    (payment) => payment.campaignBrandId === brandId && payment.status === PaymentStatus.SUCCEEDED,
  );
  const revisionCount = video.reviews.filter(
    (review) => review.campaignBrandId === brandId && review.action === VideoReviewAction.REVISION,
  ).length;
  // Once any brand has approved or paid, rejecting would take back a deal someone already agreed to.
  const anyApproval =
    video.payments.length > 0 ||
    current.some(
      (review) =>
        review.action === VideoReviewAction.ACCEPTED ||
        review.action === VideoReviewAction.PAYMENT_COMPLETED,
    );
  const inReview = latest !== null && !rejectedReview && !revisionRequested && mine === "PENDING";

  const status: VideoReviewStatus = rejectedReview
    ? "REJECTED"
    : revisionRequested
      ? "REVISION"
      : brandStatus(brandId);

  return {
    latest,
    rejectedReview: rejectedReview ?? null,
    status,
    brandStatus,
    hasPaid,
    canApprove: inReview,
    canPay: !rejectedReview && !revisionRequested && mine === VideoReviewAction.ACCEPTED,
    canRequestRevision: inReview && revisionCount < MAX_REVISION_REQUESTS,
    revisionLimitReached: revisionCount >= MAX_REVISION_REQUESTS,
    canReject: inReview && !anyApproval,
    canDownload: hasPaid && !rejectedReview,
    canShare: hasPaid && !rejectedReview && mayShare(brand),
    shareLocked: hasPaid && !rejectedReview && !mayShare(brand),
  };
}

export const listStatus = (status: VideoReviewStatus): CampaignVideoStatus =>
  status === "PAID" ? "APPROVED" : status;

// Each brand pays its share of this creator's reward; rounding leftovers land on the organizer.
export function brandChargeCents(video: ReviewVideo, brandId: string) {
  const payers = video.campaign.brands.filter(isReviewingBrand);
  const charges = videoCharges({
    rewardCents: video.campaignCreator.rewardCents,
    totalFeeCents: sumCents(payers.map((brand) => brand.shareCents)),
    invitedBrandShares: Object.fromEntries(
      payers
        .filter((brand) => brand.role !== CampaignBrandRole.ORGANIZER)
        .map((brand) => [brand.id, brand.shareCents]),
    ),
  });
  const brand = payers.find((payer) => payer.id === brandId);
  if (!brand) return 0;
  return brand.role === CampaignBrandRole.ORGANIZER
    ? charges.organizerCents
    : (charges.invitedBrands[brand.id] ?? 0);
}

export async function loadVideoForBrand(videoId: string, businessId: string) {
  const video = await prisma.campaignVideo.findUnique({
    where: { id: videoId },
    include: reviewVideoInclude,
  });
  const membership = video?.campaign.brands.find(
    (brand) => brand.businessId === businessId && isReviewingBrand(brand),
  );
  // Same answer for "not yours" and "doesn't exist", so other campaigns' video ids aren't confirmed.
  if (!video || !membership || video.versions.length === 0) throw notFound("Video not found.");
  return { video, membership };
}

export async function toVideoReview(
  video: ReviewVideo,
  membership: Brand,
  storage: VideoStorage | null,
): Promise<VideoReview> {
  const state = reviewState(video, membership);
  const latest = state.latest;
  if (!latest) throw notFound("Video not found.");
  const { creator } = video.campaignCreator;
  const brandById = new Map(video.campaign.brands.map((brand) => [brand.id, brand]));
  const playbackOf = async (key: string) => (storage ? storage.downloadUrl(key) : null);

  // Revision requests and rejections both ask the creator for a new version, so both are history.
  const revisionHistory = await Promise.all(
    video.reviews
      .filter(
        (review) =>
          review.action === VideoReviewAction.REVISION ||
          (review.action === VideoReviewAction.REJECTED && review.videoVersionId !== latest.id),
      )
      .map(async (review) => {
        const isRejection = review.action === VideoReviewAction.REJECTED;
        const reviewedVersion = review.videoVersion.version;
        const answer = video.versions.find((version) => version.version === reviewedVersion + 1);
        const brand = brandById.get(review.campaignBrandId);
        return {
          id: review.id,
          kind: isRejection ? ("REJECTION" as const) : ("REVISION" as const),
          brandName: brand ? brandNameOf(brand) : "A brand",
          message: isRejection
            ? [review.reasons.map(rejectionReasonLabel).join(", "), review.message]
                .filter(Boolean)
                .join(". ")
            : review.message,
          requestedAt: review.updatedAt.toISOString(),
          reviewedVersion,
          answer: answer
            ? { version: answer.version, playbackUrl: await playbackOf(answer.storageKey) }
            : null,
        };
      }),
  );

  const rejectedBy = state.rejectedReview && brandById.get(state.rejectedReview.campaignBrandId);

  return {
    id: video.id,
    campaignId: video.campaignId,
    campaignName: video.campaign.name,
    fileName: latest.fileName,
    description: latest.description,
    version: latest.version,
    submittedAt: latest.uploadedAt?.toISOString() ?? null,
    sizeBytes: latest.sizeBytes,
    mimeType: latest.mimeType,
    playbackUrl: await playbackOf(latest.storageKey),
    downloadUrl:
      state.canDownload && storage
        ? await storage.downloadUrl(latest.storageKey, { attachmentName: latest.fileName })
        : null,
    creatorName: creator.creatorProfile?.displayName ?? creator.fullName,
    creatorAvatarUrl: creator.creatorProfile?.avatarUrl ?? null,
    status: state.status,
    amountCents: brandChargeCents(video, membership.id),
    canApprove: state.canApprove,
    canPay: state.canPay,
    canRequestRevision: state.canRequestRevision,
    revisionLimitReached: state.revisionLimitReached,
    canReject: state.canReject,
    canShare: state.canShare,
    shareLocked: state.shareLocked,
    shares: video.sharePosts
      .filter((post) => post.businessId === membership.businessId)
      .map((post) => ({
        id: post.id,
        platform: post.platform,
        shareType: post.shareType,
        postedAt: post.createdAt.toISOString(),
      })),
    creatorPaid: video.payout !== null,
    brandReviews: video.campaign.brands.filter(isReviewingBrand).map((brand) => ({
      brandName: brandNameOf(brand),
      isYou: brand.id === membership.id,
      status: state.brandStatus(brand.id),
    })),
    rejection:
      state.rejectedReview && rejectedBy
        ? {
            brandName: brandNameOf(rejectedBy),
            reasons: state.rejectedReview.reasons.map(rejectionReasonLabel),
            message: state.rejectedReview.message,
          }
        : null,
    revisionHistory,
  };
}

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";

// Runs after the paying brand's transaction commits, so two brands paying at the same moment both see
// each other's payment; the unique payout per video makes sure only one of them pays the creator.
export async function payCreatorIfEveryonePaid(videoId: string, actorUserId: string) {
  const video = await prisma.campaignVideo.findUniqueOrThrow({
    where: { id: videoId },
    include: reviewVideoInclude,
  });
  const latest = video.versions.at(-1);
  if (video.payout || !latest) return;

  const payers = video.campaign.brands.filter(isReviewingBrand);
  const everyonePaid = payers.every((brand) =>
    video.reviews.some(
      (review) =>
        review.videoVersionId === latest.id &&
        review.campaignBrandId === brand.id &&
        review.action === VideoReviewAction.PAYMENT_COMPLETED,
    ),
  );
  if (!everyonePaid) return;

  const { campaignCreator } = video;
  const plan = campaignCreator.creator.creatorProfile?.planType ?? "FREE";
  const amounts = creatorPayout(campaignCreator.rewardCents, plan);
  const now = new Date();
  try {
    await prisma.$transaction(async (tx) => {
      const payout = await tx.payout.create({
        data: {
          videoId,
          creatorUserId: campaignCreator.creatorUserId,
          ...amounts,
          status: PayoutStatus.COMPLETED,
          paidAt: now,
        },
      });
      const wallet = await tx.wallet.upsert({
        where: { creatorUserId: campaignCreator.creatorUserId },
        create: { creatorUserId: campaignCreator.creatorUserId, balanceCents: amounts.netCents },
        update: { balanceCents: { increment: amounts.netCents } },
      });
      await tx.walletTransaction.create({
        data: { walletId: wallet.id, payoutId: payout.id, ...amounts },
      });
      await tx.campaignVideo.update({ where: { id: videoId }, data: { creatorPaidAt: now } });
      await tx.campaignCreator.update({
        where: { id: campaignCreator.id },
        data: { status: CampaignCreatorStatus.COMPLETED },
      });
      await tx.activityLog.create({
        data: {
          campaignId: video.campaignId,
          actorUserId,
          type: "CREATOR_PAID",
          message: `Every brand paid, so the creator was paid for version ${latest.version}.`,
        },
      });
    });
  } catch (error) {
    if (!isUniqueViolation(error)) throw error;
  }
}
