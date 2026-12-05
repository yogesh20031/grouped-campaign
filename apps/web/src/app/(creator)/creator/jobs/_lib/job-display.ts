import dayjs from "dayjs";

import type { CreatorJob, JobVideo } from "@gc/shared";

type BadgeVariant = "available" | "secondary" | "destructive";

const JOB_STATUS: Record<string, { label: string; variant: BadgeVariant }> = {
  NEW: { label: "New", variant: "available" },
  ACTIVE: { label: "Accepted", variant: "secondary" },
  IN_PROGRESS: { label: "Video submitted", variant: "secondary" },
  COMPLETED: { label: "Paid", variant: "available" },
  DECLINED: { label: "Declined", variant: "destructive" },
  EXPIRED: { label: "Expired", variant: "destructive" },
  REJECTED: { label: "Video rejected", variant: "destructive" },
};

const OPEN_CAMPAIGN_STATUSES = ["SCHEDULED", "ACTIVE"];
const WORKING_STATUSES = ["ACTIVE", "IN_PROGRESS", "COMPLETED", "REJECTED"];

const VIDEO_REVIEW: Record<JobVideo["reviewStatus"], { label: string; variant: BadgeVariant }> = {
  PENDING: { label: "Waiting for review", variant: "secondary" },
  APPROVED: { label: "Approved", variant: "available" },
  PAID: { label: "Paid", variant: "available" },
  REVISION: { label: "Changes requested", variant: "destructive" },
  REJECTED: { label: "Rejected", variant: "destructive" },
};

export const videoReviewBadge = (status: JobVideo["reviewStatus"]) => VIDEO_REVIEW[status];

export const showsVideoSection = (job: CreatorJob) => WORKING_STATUSES.includes(job.status);

export const jobStatusBadge = (status: string) =>
  JOB_STATUS[status] ?? { label: status, variant: "secondary" as const };

export const canAnswerJob = (job: CreatorJob) =>
  job.status === "NEW" && OPEN_CAMPAIGN_STATUSES.includes(job.campaignStatus);

export const jobEndLine = (job: CreatorJob) =>
  job.endedAt ? `Ends ${dayjs(job.endedAt).format("MMM DD, YYYY")}` : "No end date";

export const jobBrandLine = (job: CreatorJob) =>
  job.brandNames.length > 1 ? `Grouped · ${job.brandNames.join(", ")}` : (job.brandNames[0] ?? "");
