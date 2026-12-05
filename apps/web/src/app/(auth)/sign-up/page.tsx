import { redirect } from "next/navigation";

import { invitationAuthPath, invitationLine, loadInvitationPreview } from "@/lib/invitation";
import { getSessionUser, homePathFor } from "@/lib/session";

import { SignUpForm } from "../_components/SignUpForm";

type SignUpPageProps = { searchParams: Promise<{ invitation?: string }> };

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const { invitation: token = "" } = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(token ? `/invitation/${token}` : homePathFor(user));

  const invitation = token ? await loadInvitationPreview(token) : null;
  if (invitation?.status === "PENDING" && invitation.hasAccount) {
    redirect(invitationAuthPath(token, invitation));
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Create your account</h1>
        <p className="text-muted-foreground text-sm" data-testid="sign-up-subtitle">
          {invitation
            ? `${invitationLine(invitation)} Create your account to see the invite and join.`
            : "Sign up as a brand or as a creator."}
        </p>
      </div>
      {/* The invite can only be accepted from the invited address, so it's filled in and locked. */}
      <SignUpForm invitationToken={token} invitedEmail={invitation?.email ?? ""} />
    </div>
  );
}
