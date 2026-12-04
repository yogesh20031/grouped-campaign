import { z } from "zod";

import type { CampaignVideoStatus } from "@gc/shared";

// Merope's content filters, without "Rejected Videos": this app has no reject action.
export const CONTENT_FILTERS = [
  { value: "all", label: "All Contents", status: null },
  { value: "pending", label: "Pending Reviews", status: "PENDING" },
  { value: "approved", label: "Approved Videos", status: "APPROVED" },
  { value: "revision", label: "Revision Requested", status: "REVISION" },
] as const satisfies { value: string; label: string; status: CampaignVideoStatus | null }[];

export type ContentFilter = (typeof CONTENT_FILTERS)[number]["value"];

export const contentFilterSchema = z
  .enum(CONTENT_FILTERS.map((filter) => filter.value))
  .catch("all");
