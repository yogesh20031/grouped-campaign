"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { apiFetch } from "@/lib/api";
import { requireBrand } from "@/lib/session";

export async function deleteCampaignAction(campaignId: string) {
  await requireBrand();
  const id = z.uuid().safeParse(campaignId);
  if (!id.success) return { ok: false, message: "Campaign not found." };

  const result = await apiFetch(`/campaigns/${id.data}`, { method: "DELETE", schema: z.unknown() });
  if (!result.ok) return { ok: false, message: result.message };
  revalidatePath("/campaigns");
  return { ok: true, message: "" };
}
