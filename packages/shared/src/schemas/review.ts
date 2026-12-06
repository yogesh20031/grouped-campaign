import { z } from "zod";

// Merope caps revision requests at 3 per video; here it's 3 per brand, since each brand reviews separately.
export const MAX_REVISION_REQUESTS = 3;

export const VIDEO_REJECTION_REASONS = [
  {
    id: "OFF_BRIEF",
    label: "Doesn't follow the brief",
    description: "The video misses the script or what the brands asked to show.",
  },
  {
    id: "BRAND_MISSING",
    label: "Brand or product not shown",
    description: "One or more of the brands or products doesn't appear clearly.",
  },
  {
    id: "LOW_QUALITY",
    label: "Poor video or audio quality",
    description: "Blurry, shaky, too dark, or the sound is hard to hear.",
  },
  {
    id: "INAPPROPRIATE",
    label: "Inappropriate content",
    description: "Content that isn't suitable for the brands.",
  },
  { id: "OTHERS", label: "Others", description: "Tell the creator what went wrong." },
] as const;

export type VideoRejectionReasonId = (typeof VIDEO_REJECTION_REASONS)[number]["id"];
const REASON_IDS = VIDEO_REJECTION_REASONS.map((reason) => reason.id);

export const rejectionReasonLabel = (id: string) =>
  VIDEO_REJECTION_REASONS.find((reason) => reason.id === id)?.label ?? id;

export const requestRevisionSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Describe the changes you'd like")
    .max(2000, "Keep the change request under 2,000 characters"),
});
export type RequestRevisionInput = z.infer<typeof requestRevisionSchema>;

export const rejectVideoSchema = z
  .object({
    reasons: z
      .array(z.enum(REASON_IDS))
      .min(1, "Select at least one reason")
      .transform((reasons) => [...new Set(reasons)]),
    otherReason: z.string().trim().max(500, "Keep the reason under 500 characters").default(""),
  })
  .refine((input) => !input.reasons.includes("OTHERS") || input.otherReason !== "", {
    message: "Specify the reason",
    path: ["otherReason"],
  });
export type RejectVideoInput = z.input<typeof rejectVideoSchema>;

export const VIDEO_REVIEW_STATUSES = [
  "PENDING",
  "APPROVED",
  "PAID",
  "REVISION",
  "REJECTED",
] as const;
export type VideoReviewStatus = (typeof VIDEO_REVIEW_STATUSES)[number];

const rejectionSchema = z.object({
  brandName: z.string(),
  reasons: z.array(z.string()),
  message: z.string(),
});

export const videoReviewSchema = z.object({
  id: z.string(),
  campaignId: z.string(),
  campaignName: z.string(),
  fileName: z.string(),
  description: z.string(),
  version: z.number(),
  submittedAt: z.string().nullable(),
  sizeBytes: z.number(),
  mimeType: z.string(),
  playbackUrl: z.string().nullable(),
  downloadUrl: z.string().nullable(),
  creatorName: z.string(),
  creatorAvatarUrl: z.string().nullable(),
  status: z.enum(VIDEO_REVIEW_STATUSES),
  amountCents: z.number(),
  canApprove: z.boolean(),
  canPay: z.boolean(),
  canRequestRevision: z.boolean(),
  revisionLimitReached: z.boolean(),
  canReject: z.boolean(),
  // After paying, the organizer can share; an invited brand needs a paid plan, so it sees the share locked.
  canShare: z.boolean(),
  shareLocked: z.boolean(),
  shares: z.array(
    z.object({ id: z.string(), platform: z.string(), shareType: z.string(), postedAt: z.string() }),
  ),
  creatorPaid: z.boolean(),
  brandReviews: z.array(
    z.object({ brandName: z.string(), isYou: z.boolean(), status: z.enum(VIDEO_REVIEW_STATUSES) }),
  ),
  rejection: rejectionSchema.nullable(),
  revisionHistory: z.array(
    z.object({
      id: z.string(),
      kind: z.enum(["REVISION", "REJECTION"]),
      brandName: z.string(),
      message: z.string(),
      requestedAt: z.string(),
      reviewedVersion: z.number(),
      answer: z.object({ version: z.number(), playbackUrl: z.string().nullable() }).nullable(),
    }),
  ),
});
export type VideoReview = z.infer<typeof videoReviewSchema>;
export const videoReviewResponseSchema = z.object({ video: videoReviewSchema });

export const SHARE_PLATFORMS = ["INSTAGRAM", "TIKTOK", "YOUTUBE", "FACEBOOK"] as const;
export type SharePlatform = (typeof SHARE_PLATFORMS)[number];

// Posting is mocked: each post is stored as posted at once.
export const shareVideoSchema = z.object({
  posts: z
    .array(
      z.object({
        platform: z.enum(SHARE_PLATFORMS),
        shareType: z.string().trim().max(40).default(""),
        title: z.string().trim().max(200).default(""),
        caption: z.string().trim().max(2_200).default(""),
      }),
    )
    .min(1, "Pick at least one platform")
    .max(SHARE_PLATFORMS.length),
});
export type ShareVideoInput = z.input<typeof shareVideoSchema>;
