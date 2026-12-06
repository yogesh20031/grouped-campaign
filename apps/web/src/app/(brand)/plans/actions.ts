"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { buyPlanResponseSchema, buyPlanSchema } from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { requireBrand } from "@/lib/session";

// Only paths inside this app, so the plans page can't be used to bounce people to another site.
const nextPathSchema = z
  .string()
  .regex(/^\/(?!\/)[\w\-/]*$/)
  .catch("/campaigns");

export async function buyPlanAction(planType: string, next: string) {
  await requireBrand();
  const input = buyPlanSchema.safeParse({ planType });
  if (!input.success) return { message: "Pick a plan." };
  const result = await apiFetch("/business/plan", {
    method: "POST",
    body: input.data,
    schema: buyPlanResponseSchema,
  });
  if (!result.ok) return { message: result.message };
  revalidatePath("/", "layout");
  redirect(nextPathSchema.parse(next));
}
