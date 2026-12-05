import { invitationPreviewResponseSchema, invitationTokenSchema } from "@gc/shared";
import type { InvitationPreview } from "@gc/shared";

import { apiFetch } from "./api";

export async function loadInvitationPreview(token: string) {
  const parsed = invitationTokenSchema.safeParse(token);
  if (!parsed.success) return null;
  const result = await apiFetch(`/invitations/${parsed.data}`, {
    schema: invitationPreviewResponseSchema,
  });
  return result.ok ? result.data.invitation : null;
}

// A signed-out invitee goes to log in when the invited email already has an account, else to sign up.
export const invitationAuthPath = (token: string, invitation: InvitationPreview) =>
  `${invitation.hasAccount ? "/login" : "/sign-up"}?invitation=${token}`;

export const invitationLine = (invitation: InvitationPreview) =>
  `${invitation.campaign.organizerName} invited you to “${invitation.campaign.name || "a campaign"}”.`;
