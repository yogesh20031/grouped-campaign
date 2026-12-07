"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  creatorJobAnswerSchema,
  creatorJobResponseSchema,
  startVideoUploadSchema,
  videoUploadTicketSchema,
} from "@gc/shared";
import type { StartVideoUploadInput } from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { requireCreator } from "@/lib/session";

const NOT_AVAILABLE = { ok: false as const, message: "This job isn't available." };

export async function answerJobAction(jobId: string, answer: string) {
  await requireCreator();
  const id = z.uuid().safeParse(jobId);
  const parsedAnswer = creatorJobAnswerSchema.safeParse(answer);
  if (!id.success || !parsedAnswer.success) return { message: NOT_AVAILABLE.message };

  const result = await apiFetch(`/creator/jobs/${id.data}/${parsedAnswer.data}`, {
    method: "POST",
    schema: creatorJobResponseSchema,
  });
  if (!result.ok) return { message: result.message };
  revalidatePath("/creator/jobs", "layout");
  return { message: "" };
}

// Hands the browser a signed link; the video itself goes straight from the browser to storage.
export async function startVideoUploadAction(jobId: string, input: StartVideoUploadInput) {
  await requireCreator();
  const id = z.uuid().safeParse(jobId);
  if (!id.success) return NOT_AVAILABLE;
  const parsed = startVideoUploadSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Choose a video." };
  }

  const result = await apiFetch(`/creator/jobs/${id.data}/videos`, {
    method: "POST",
    body: parsed.data,
    schema: videoUploadTicketSchema,
  });
  if (!result.ok) return { ok: false as const, message: result.message };
  return { ok: true as const, ticket: result.data };
}

export async function finishVideoUploadAction(jobId: string, versionId: string) {
  await requireCreator();
  const id = z.uuid().safeParse(jobId);
  const version = z.uuid().safeParse(versionId);
  if (!id.success || !version.success) return NOT_AVAILABLE;

  const result = await apiFetch(`/creator/jobs/${id.data}/videos/${version.data}/complete`, {
    method: "POST",
    schema: creatorJobResponseSchema,
  });
  if (!result.ok) return { ok: false as const, message: result.message };
  revalidatePath("/creator/jobs", "layout");
  return { ok: true as const, message: "" };
}
