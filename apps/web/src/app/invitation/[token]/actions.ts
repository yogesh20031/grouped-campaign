"use server";

import { redirect } from "next/navigation";

import {
  acceptInvitationSchema,
  invitationResponseResultSchema,
  invitationTokenSchema,
} from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { requireBrand } from "@/lib/session";

export type InvitationActionState = { message: string };

async function respond(token: string, answer: "accept" | "decline", body: unknown) {
  await requireBrand();
  const parsedToken = invitationTokenSchema.safeParse(token);
  if (!parsedToken.success) return { message: "This invite link isn't valid." };

  const result = await apiFetch(`/invitations/${parsedToken.data}/${answer}`, {
    method: "POST",
    body,
    schema: invitationResponseResultSchema,
  });
  if (!result.ok) return { message: result.message };
  return null;
}

export async function acceptInvitationAction(
  token: string,
  _previous: InvitationActionState,
  formData: FormData,
): Promise<InvitationActionState> {
  const brief = formData.get("brief");
  const parsed = acceptInvitationSchema.safeParse({
    brief: typeof brief === "string" ? brief : "",
  });
  if (!parsed.success) return { message: "Keep your video script under 2,000 characters." };

  const failure = await respond(token, "accept", parsed.data);
  if (failure) return failure;
  redirect("/campaigns");
}

export async function declineInvitationAction(token: string): Promise<InvitationActionState> {
  const failure = await respond(token, "decline", {});
  if (failure) return failure;
  redirect(`/invitation/${token}`);
}
