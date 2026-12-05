import { z } from "zod";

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
});
export type CreatorJob = z.infer<typeof creatorJobSchema>;

export const creatorJobListResponseSchema = z.object({ jobs: z.array(creatorJobSchema) });

export const CREATOR_JOB_ANSWERS = ["accept", "decline"] as const;
export const creatorJobAnswerSchema = z.enum(CREATOR_JOB_ANSWERS);
export type CreatorJobAnswer = z.infer<typeof creatorJobAnswerSchema>;

export const creatorJobResponseSchema = z.object({ job: creatorJobSchema });
