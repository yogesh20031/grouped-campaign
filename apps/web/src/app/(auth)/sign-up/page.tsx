import { redirect } from "next/navigation";

import { invitationPreviewResponseSchema, invitationTokenSchema } from "@gc/shared";

import { apiFetch } from "@/lib/api";
import { getSessionUser, homePathFor } from "@/lib/session";

import { SignUpForm } from "../_components/SignUpForm";

type SignUpPageProps = { searchParams: Promise<{ invitation?: string }> };

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const { invitation = "" } = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(invitation ? `/invitation/${invitation}` : homePathFor(user));

  const invitedEmail = await invitedEmailFor(invitation);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Create your account</h1>
        <p className="text-muted-foreground text-sm">
          {invitation
            ? "Sign up to join the campaign you were invited to."
            : "Sign up as a brand or as a creator."}
        </p>
      </div>
      <SignUpForm invitationToken={invitation} invitedEmail={invitedEmail} />
    </div>
  );
}

// Fills in the email the invite went to, since the invite can only be accepted from that address.
async function invitedEmailFor(invitation: string) {
  const token = invitationTokenSchema.safeParse(invitation);
  if (!token.success) return "";
  const result = await apiFetch(`/invitations/${token.data}`, { schema: invitationPreviewResponseSchema });
  return result.ok ? result.data.invitation.email : "";
}
