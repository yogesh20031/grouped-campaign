import dayjs from "dayjs";

import type { CreatorJob } from "@gc/shared";

type BadgeVariant = "available" | "secondary" | "destructive";

const JOB_STATUS: Record<string, { label: string; variant: BadgeVariant }> = {
  NEW: { label: "New", variant: "available" },
  ACTIVE: { label: "Accepted", variant: "secondary" },
  IN_PROGRESS: { label: "In progress", variant: "secondary" },
  COMPLETED: { label: "Completed", variant: "secondary" },
  DECLINED: { label: "Declined", variant: "destructive" },
  EXPIRED: { label: "Expired", variant: "destructive" },
};

const OPEN_CAMPAIGN_STATUSES = ["SCHEDULED", "ACTIVE"];

export const jobStatusBadge = (status: string) =>
  JOB_STATUS[status] ?? { label: status, variant: "secondary" as const };

export const canAnswerJob = (job: CreatorJob) =>
  job.status === "NEW" && OPEN_CAMPAIGN_STATUSES.includes(job.campaignStatus);

export const jobEndLine = (job: CreatorJob) =>
  job.endedAt ? `Ends ${dayjs(job.endedAt).format("MMM DD, YYYY")}` : "No end date";

export const jobBrandLine = (job: CreatorJob) =>
  job.brandNames.length > 1 ? `Grouped · ${job.brandNames.join(", ")}` : (job.brandNames[0] ?? "");
