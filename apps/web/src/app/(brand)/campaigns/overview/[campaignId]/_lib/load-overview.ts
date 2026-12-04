import { notFound } from "next/navigation";
import { cache } from "react";
import { z } from "zod";

import { campaignResponseSchema, campaignVideoListResponseSchema } from "@gc/shared";

import { apiFetch } from "@/lib/api";

const campaignIdSchema = z.uuid();

// cache() lets the layout and the tab page share one request per render.
export const loadOverviewCampaign = cache(async (campaignId: string) => {
  const id = campaignIdSchema.safeParse(campaignId);
  if (!id.success) notFound();
  const result = await apiFetch(`/campaigns/${id.data}`, { schema: campaignResponseSchema });
  if (!result.ok) notFound();
  return result.data.campaign;
});

export const loadCampaignVideos = cache(async (campaignId: string) => {
  const id = campaignIdSchema.safeParse(campaignId);
  if (!id.success) return { ok: false as const, videos: [] };
  const result = await apiFetch(`/campaigns/${id.data}/videos`, {
    schema: campaignVideoListResponseSchema,
  });
  return result.ok
    ? { ok: true as const, videos: result.data.videos }
    : { ok: false as const, videos: [] };
});
