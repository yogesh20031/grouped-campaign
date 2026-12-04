import { z } from "zod";

import type { CampaignSummary } from "@gc/shared";

export const SORT_OPTIONS = [
  { value: "date-desc", label: "Date (Newest)" },
  { value: "date-asc", label: "Date (Oldest)" },
  { value: "name-asc", label: "Name (A-Z)" },
  { value: "name-desc", label: "Name (Z-A)" },
] as const;

export type SortValue = (typeof SORT_OPTIONS)[number]["value"];
export const DEFAULT_SORT: SortValue = "date-desc";

const SORT_VALUES = SORT_OPTIONS.map((option) => option.value);

export const listingSearchSchema = z.object({
  view: z.enum(["grid", "list"]).catch("grid"),
  sort: z.enum(SORT_VALUES).catch(DEFAULT_SORT),
  name: z.string().trim().max(120).catch(""),
});
export type ListingSearch = z.infer<typeof listingSearchSchema>;

const COMPARE: Record<SortValue, (a: CampaignSummary, b: CampaignSummary) => number> = {
  "date-desc": (a, b) => b.createdAt.localeCompare(a.createdAt),
  "date-asc": (a, b) => a.createdAt.localeCompare(b.createdAt),
  "name-asc": (a, b) => a.name.localeCompare(b.name),
  "name-desc": (a, b) => b.name.localeCompare(a.name),
};

export function applyListing(campaigns: CampaignSummary[], { sort, name }: ListingSearch) {
  const query = name.toLowerCase();
  return campaigns
    .filter((campaign) => !query || campaign.name.toLowerCase().includes(query))
    .toSorted(COMPARE[sort]);
}
