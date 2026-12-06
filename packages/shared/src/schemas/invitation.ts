import { z } from "zod";

export const INVITATION_STATUSES = [
  "PENDING",
  "ACCEPTED",
  "DECLINED",
  "EXPIRED",
  "REVOKED",
] as const;
export type InvitationStatus = (typeof INVITATION_STATUSES)[number];

export const INVITATION_TTL_DAYS = 7;

// Tokens are 32 random bytes in base64url, so anything else is not a real invite link.
export const invitationTokenSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{40,60}$/, "This invite link isn't valid.");

export const invitationPreviewSchema = z.object({
  status: z.enum(INVITATION_STATUSES),
  email: z.string(),
  // Whether the invited email already has a Veel account, so the link can send them to log in or sign up.
  hasAccount: z.boolean(),
  invitedName: z.string(),
  expiresAt: z.string(),
  campaign: z.object({
    id: z.string(),
    name: z.string(),
    organizerName: z.string(),
    description: z.string(),
    endedAt: z.string().nullable(),
    creatorCount: z.number(),
    totalFeeCents: z.number(),
    shareCents: z.number(),
    otherBrandNames: z.array(z.string()),
    hostScripts: z.array(z.object({ brandName: z.string(), script: z.string() })),
  }),
});
export type InvitationPreview = z.infer<typeof invitationPreviewSchema>;

export const invitationPreviewResponseSchema = z.object({ invitation: invitationPreviewSchema });

export const invitationResponseResultSchema = z.object({
  campaignId: z.string(),
  status: z.enum(INVITATION_STATUSES),
});

// The invited brand's own video script: what creators should show about its business in the shared video.
export const acceptInvitationSchema = z.object({
  brief: z.string().trim().max(2_000).default(""),
});

// A pending invite as the invited brand sees it inside the app, answered by invitation id instead of the emailed token.
export const brandInvitationSchema = invitationPreviewSchema.extend({ id: z.string() });
export type BrandInvitation = z.infer<typeof brandInvitationSchema>;
export const brandInvitationsResponseSchema = z.object({ invitations: z.array(brandInvitationSchema) });
