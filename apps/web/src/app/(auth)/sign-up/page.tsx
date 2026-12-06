import Link from "next/link";
import { redirect } from "next/navigation";

import { UserRole } from "@gc/shared";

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
    <div className="space-y-6" data-testid="brand-auth">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Create your account</h1>
        <p className="text-muted-foreground text-sm" data-testid="sign-up-subtitle">
          {invitation
            ? `${invitationLine(invitation)} Create your account to see the invite and join.`
            : "Create your brand account. Creators sign up on the phone."}
        </p>
      </div>
      {/* The invite can only be accepted from the invited address, so it's filled in and locked. */}
      <SignUpForm
        role={UserRole.BUSINESS}
        invitationToken={token}
        invitedEmail={invitation?.email ?? ""}
        footer={
          <>
            Already have a brand account?{" "}
            <Link
              href={token ? `/login?invitation=${token}` : "/login"}
              className="text-primary font-medium"
            >
              Log in
            </Link>
          </>
        }
      />
    </div>
  );
}
