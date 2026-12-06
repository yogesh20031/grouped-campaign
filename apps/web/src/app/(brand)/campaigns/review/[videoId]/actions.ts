"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  rejectVideoSchema,
  requestRevisionSchema,
  shareVideoSchema,
  videoReviewResponseSchema,
} from "@gc/shared";
import type { RejectVideoInput, ShareVideoInput } from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { requireBrand } from "@/lib/session";

type ReviewResult = { ok: true } | { ok: false; message: string };

const NOT_FOUND: ReviewResult = { ok: false, message: "This video isn't available." };

async function sendReview(videoId: string, action: string, body?: unknown): Promise<ReviewResult> {
  const result = await apiFetch(`/videos/${videoId}/${action}`, {
    method: "POST",
    body,
    schema: videoReviewResponseSchema,
  });
  if (!result.ok) return { ok: false, message: result.message };
  // The campaign's Content and Overview tabs show the same status, so they refresh too.
  revalidatePath("/campaigns", "layout");
  return { ok: true };
}

const videoIdOf = (videoId: string) => z.uuid().safeParse(videoId);

export async function approveVideoAction(videoId: string) {
  await requireBrand();
  const id = videoIdOf(videoId);
  return id.success ? sendReview(id.data, "approve") : NOT_FOUND;
}

export async function payVideoAction(videoId: string) {
  await requireBrand();
  const id = videoIdOf(videoId);
  return id.success ? sendReview(id.data, "pay") : NOT_FOUND;
}

export async function requestRevisionAction(videoId: string, message: string) {
  await requireBrand();
  const id = videoIdOf(videoId);
  if (!id.success) return NOT_FOUND;
  const input = requestRevisionSchema.safeParse({ message });
  if (!input.success) {
    return {
      ok: false as const,
      message: input.error.issues[0]?.message ?? "Describe the changes.",
    };
  }
  return sendReview(id.data, "revision", input.data);
}

export async function rejectVideoAction(videoId: string, rejection: RejectVideoInput) {
  await requireBrand();
  const id = videoIdOf(videoId);
  if (!id.success) return NOT_FOUND;
  const input = rejectVideoSchema.safeParse(rejection);
  if (!input.success) {
    return { ok: false as const, message: input.error.issues[0]?.message ?? "Pick a reason." };
  }
  return sendReview(id.data, "reject", input.data);
}

export async function shareVideoAction(videoId: string, share: ShareVideoInput) {
  await requireBrand();
  const id = videoIdOf(videoId);
  if (!id.success) return NOT_FOUND;
  const input = shareVideoSchema.safeParse(share);
  if (!input.success)
    return { ok: false, message: input.error.issues[0]?.message ?? "Check the post." };
  return sendReview(id.data, "share", input.data);
}
