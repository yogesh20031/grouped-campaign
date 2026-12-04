"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import {
  basicsStepSchema,
  campaignResponseSchema,
  creatorPreferencesStepSchema,
  invitedBrandsStepSchema,
  publishSchema,
  rewardsStepSchema,
  videoPreferencesStepSchema,
} from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { requireBrand } from "@/lib/session";

import type { SaveResult } from "./_lib/save-result";
import { stepHref } from "./_lib/steps";

const campaignIdSchema = z.uuid();

const invalid = (error: z.ZodError): SaveResult => ({
  ok: false,
  message: error.issues[0]?.message ?? "Please check the highlighted fields.",
  fields: Object.fromEntries(error.issues.map((issue) => [issue.path.join("."), issue.message])),
});

// Server actions are public endpoints: check the session and the input here, even though the API checks again.
async function send(
  campaignId: unknown,
  path: string,
  method: "PATCH" | "POST",
  schema: z.ZodType,
  input: unknown,
): Promise<SaveResult> {
  await requireBrand();
  const id = campaignIdSchema.safeParse(campaignId);
  if (!id.success) return { ok: false, message: "This campaign no longer exists.", fields: {} };
  const body = schema.safeParse(input);
  if (!body.success) return invalid(body.error);

  const result = await apiFetch(`/campaigns/${id.data}${path}`, {
    method,
    body: body.data,
    schema: campaignResponseSchema,
  });
  return result.ok ? { ok: true } : { ok: false, message: result.message, fields: result.fields };
}

export async function createCampaignAction() {
  await requireBrand();
  const result = await apiFetch("/campaigns", { method: "POST", schema: campaignResponseSchema });
  if (!result.ok) redirect("/campaigns?error=create");
  redirect(stepHref(result.data.campaign.id, "basics"));
}

export async function saveBasicsAction(campaignId: string, input: unknown) {
  return send(campaignId, "/basics", "PATCH", basicsStepSchema, input);
}

export async function saveVideoPreferencesAction(campaignId: string, input: unknown) {
  return send(campaignId, "/video-preferences", "PATCH", videoPreferencesStepSchema, input);
}

export async function saveCreatorPreferencesAction(campaignId: string, input: unknown) {
  return send(campaignId, "/creator-preferences", "PATCH", creatorPreferencesStepSchema, input);
}

export async function saveInvitedBrandsAction(campaignId: string, input: unknown) {
  return send(campaignId, "/brands", "PATCH", invitedBrandsStepSchema, input);
}

export async function saveRewardsAction(campaignId: string, input: unknown) {
  return send(campaignId, "/rewards", "PATCH", rewardsStepSchema, input);
}

export async function publishCampaignAction(campaignId: string, input: unknown) {
  return send(campaignId, "/publish", "POST", publishSchema, input);
}
