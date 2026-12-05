import type { CampaignVideoStatus } from "@gc/shared";

export type StatusMeta = { label: string; dotClass: string };

// Merope's status pills, with its amber/emerald/indigo/rose dots mapped onto theme colors.
const CREATOR_STATUS: Record<string, StatusMeta> = {
  NEW: { label: "Pending", dotClass: "bg-warning" },
  ACTIVE: { label: "Active", dotClass: "bg-success" },
  IN_PROGRESS: { label: "Active", dotClass: "bg-success" },
  COMPLETED: { label: "Completed", dotClass: "bg-primary" },
  DECLINED: { label: "Uninterested", dotClass: "bg-muted-foreground" },
  EXPIRED: { label: "Expired", dotClass: "bg-destructive" },
  REJECTED: { label: "Video rejected", dotClass: "bg-destructive" },
};

export const creatorStatusMeta = (status: string) =>
  CREATOR_STATUS[status] ?? { label: status, dotClass: "bg-muted-foreground" };

export const VIDEO_STATUS: Record<CampaignVideoStatus, StatusMeta> = {
  PENDING: { label: "Pending Review", dotClass: "bg-warning" },
  APPROVED: { label: "Approved", dotClass: "bg-success" },
  REVISION: { label: "Revision Requested", dotClass: "bg-primary" },
  REJECTED: { label: "Rejected", dotClass: "bg-destructive" },
};

const BRAND_STATUS: Record<string, StatusMeta> = {
  INVITED: { label: "Invited", dotClass: "bg-warning" },
  ACCEPTED: { label: "Joined", dotClass: "bg-success" },
  DECLINED: { label: "Declined", dotClass: "bg-destructive" },
  EXPIRED: { label: "Invite expired", dotClass: "bg-muted-foreground" },
  REPLACED: { label: "Replaced", dotClass: "bg-muted-foreground" },
  COVERED: { label: "Covered by organizer", dotClass: "bg-muted-foreground" },
};

export const brandStatusMeta = (status: string) =>
  BRAND_STATUS[status] ?? { label: status, dotClass: "bg-muted-foreground" };

export const ACCEPTED_CREATOR_STATUSES = ["ACTIVE", "IN_PROGRESS", "COMPLETED"];
