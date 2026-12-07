import { z } from "zod";

import { promotionDetailsSchema } from "./campaign";

export const VIDEO_MIME_TYPES = ["video/mp4", "video/quicktime", "video/webm"] as const;
export const VIDEO_EXTENSIONS: Record<(typeof VIDEO_MIME_TYPES)[number], string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};
export const MAX_VIDEO_BYTES = 500 * 1024 * 1024;

export const JOB_VIDEO_REVIEW_STATUSES = [
  "PENDING",
  "APPROVED",
  "PAID",
  "REVISION",
  "REJECTED",
] as const;

// The creator's latest submitted version and where each brand's review of it stands.
export const jobVideoSchema = z.object({
  version: z.number(),
  fileName: z.string(),
  submittedAt: z.string().nullable(),
  reviewStatus: z.enum(JOB_VIDEO_REVIEW_STATUSES),
  revisionNotes: z.array(z.object({ brandName: z.string(), message: z.string() })),
  rejection: z
    .object({ brandName: z.string(), reasons: z.array(z.string()), message: z.string() })
    .nullable(),
  paidCents: z.number().nullable(),
  playbackUrl: z.string().nullable(),
});
export type JobVideo = z.infer<typeof jobVideoSchema>;

// A job is one creator's place in a launched campaign: the brands picked them and they accept or decline.
export const creatorJobSchema = z.object({
  id: z.string(),
  campaignId: z.string(),
  campaignName: z.string(),
  description: z.string(),
  status: z.string(),
  campaignStatus: z.string(),
  rewardCents: z.number(),
  endedAt: z.string().nullable(),
  createdAt: z.string(),
  isGrouped: z.boolean(),
  brandNames: z.array(z.string()),
  videoScripts: z.array(z.object({ brandName: z.string(), script: z.string() })),
  // Shown on the collab detail screen. Plain strings: they're only displayed, so an unexpected value
  // shouldn't stop the creator's whole list from loading.
  participationType: z.string(),
  promotionType: z.string().nullable(),
  promotionDetails: promotionDetailsSchema.nullable(),
  videoRequirement: z.object({
    campaignVideoType: z.string().nullable(),
    videoOrientationType: z.string().nullable(),
    videoDurationType: z.string().nullable(),
    videoQualityType: z.string().nullable(),
  }),
  usageRights: z.object({
    contentOwnershipType: z.string().nullable(),
    businessUsageRightTypes: z.array(z.string()),
    usageDurationType: z.string().nullable(),
  }),
  video: jobVideoSchema.nullable(),
  canUpload: z.boolean(),
});
export type CreatorJob = z.infer<typeof creatorJobSchema>;

export const creatorJobListResponseSchema = z.object({
  jobs: z.array(creatorJobSchema),
  uploadsEnabled: z.boolean(),
});

export const CREATOR_JOB_ANSWERS = ["accept", "decline"] as const;
export const creatorJobAnswerSchema = z.enum(CREATOR_JOB_ANSWERS);
export type CreatorJobAnswer = z.infer<typeof creatorJobAnswerSchema>;

export const creatorJobResponseSchema = z.object({ job: creatorJobSchema });

export const creatorJobDetailResponseSchema = z.object({
  job: creatorJobSchema,
  uploadsEnabled: z.boolean(),
});

export const startVideoUploadSchema = z.object({
  fileName: z.string().trim().min(1, "Choose a video").max(200),
  mimeType: z.enum(VIDEO_MIME_TYPES, "Upload an MP4, MOV or WebM video"),
  sizeBytes: z
    .number()
    .int()
    .positive("This file is empty")
    .max(MAX_VIDEO_BYTES, "Videos can be up to 500 MB"),
});
export type StartVideoUploadInput = z.infer<typeof startVideoUploadSchema>;

export const videoUploadTicketSchema = z.object({
  versionId: z.string(),
  version: z.number(),
  uploadUrl: z.string(),
});
export type VideoUploadTicket = z.infer<typeof videoUploadTicketSchema>;
