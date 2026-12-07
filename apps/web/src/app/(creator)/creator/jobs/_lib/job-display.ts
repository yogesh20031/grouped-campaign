import dayjs from "dayjs";

import type { CreatorJob, JobVideo } from "@gc/shared";

type BadgeVariant = "available" | "primarySoft" | "destructive";

const JOB_STATUS_LABELS: Record<string, string> = {
  NEW: "New",
  ACTIVE: "Accepted",
  IN_PROGRESS: "In review",
  COMPLETED: "Paid",
  DECLINED: "Declined",
  EXPIRED: "Expired",
  REJECTED: "Video rejected",
};

const OPEN_CAMPAIGN_STATUSES = ["SCHEDULED", "ACTIVE"];
const WORKING_STATUSES = ["ACTIVE", "IN_PROGRESS", "COMPLETED", "REJECTED"];

const VIDEO_REVIEW: Record<JobVideo["reviewStatus"], { label: string; variant: BadgeVariant }> = {
  PENDING: { label: "Waiting for review", variant: "primarySoft" },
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

type ClosedNotice = { title: string; message: string };

const CLOSED_NOTICES: Record<string, ClosedNotice> = {
  EXPIRED: {
    title: "Collaboration Expired",
    message: "The collaboration has expired. You can no longer accept or submit content.",
  },
  DECLINED: {
    title: "Collaboration Declined",
    message: "You declined this collaboration, so it's closed for you.",
  },
};

// Shown pinned to the bottom of the collab detail when the creator can no longer act on it.
export const jobClosedNotice = (job: CreatorJob) => CLOSED_NOTICES[job.status];

export const participationLabel = (participationType: string) =>
  participationType === "OPEN" ? "Public" : "Invite Only";
