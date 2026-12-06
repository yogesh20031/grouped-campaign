"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { apiFetch } from "@/lib/api";
import { requireBrand } from "@/lib/session";

type AnswerResult = { ok: true } | { ok: false; message: string };

const answerSchema = z.object({ invitationId: z.uuid(), answer: z.enum(["accept", "decline"]) });

export async function answerInvitationAction(
  invitationId: string,
  answer: string,
): Promise<AnswerResult> {
  await requireBrand();
  const parsed = answerSchema.safeParse({ invitationId, answer });
  if (!parsed.success) return { ok: false, message: "This invite isn't available." };

  const result = await apiFetch(
    `/me/invitations/${parsed.data.invitationId}/${parsed.data.answer}`,
    {
      method: "POST",
      body: parsed.data.answer === "accept" ? { brief: "" } : undefined,
      schema: z.unknown(),
    },
  );
  if (!result.ok) return { ok: false, message: result.message };
  revalidatePath("/campaigns", "layout");
  revalidatePath("/invitations");
  return { ok: true };
}
