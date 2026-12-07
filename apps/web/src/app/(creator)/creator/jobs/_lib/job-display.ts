import dayjs from "dayjs";

import type { CreatorJob, JobVideo } from "@gc/shared";

type BadgeVariant = "available" | "secondary" | "destructive";

const JOB_STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  ACTIVE: "Accepted",
  IN_PROGRESS: "Video submitted",
  COMPLETED: "Paid",
  DECLINED: "Declined",
  EXPIRED: "Expired",
  REJECTED: "Video rejected",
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

export const jobStatusLabel = (status: string) => JOB_STATUS_LABELS[status] ?? status;

export const canAnswerJob = (job: CreatorJob) =>
  job.status === "NEW" && OPEN_CAMPAIGN_STATUSES.includes(job.campaignStatus);

export const jobEndLine = (job: CreatorJob) =>
  job.endedAt ? `Ends ${dayjs(job.endedAt).format("MMM DD, YYYY")}` : "No end date";

export const jobBrandLine = (job: CreatorJob) =>
  job.brandNames.length > 1 ? `Grouped · ${job.brandNames.join(", ")}` : (job.brandNames[0] ?? "");
