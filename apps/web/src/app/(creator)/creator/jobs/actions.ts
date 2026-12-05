"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { creatorJobAnswerSchema, creatorJobResponseSchema } from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { requireCreator } from "@/lib/session";

export async function answerJobAction(jobId: string, answer: string) {
  await requireCreator();
  const id = z.uuid().safeParse(jobId);
  const parsedAnswer = creatorJobAnswerSchema.safeParse(answer);
  if (!id.success || !parsedAnswer.success) return { message: "This job isn't available." };

  const result = await apiFetch(`/creator/jobs/${id.data}/${parsedAnswer.data}`, {
    method: "POST",
    schema: creatorJobResponseSchema,
  });
  if (!result.ok) return { message: result.message };
  revalidatePath("/creator/jobs");
  return { message: "" };
}
