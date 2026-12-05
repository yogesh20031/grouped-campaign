import { redirect } from "next/navigation";

import { invitationAuthPath, invitationLine, loadInvitationPreview } from "@/lib/invitation";
import { getSessionUser, homePathFor } from "@/lib/session";

import { LoginForm } from "../_components/LoginForm";

type LoginPageProps = { searchParams: Promise<{ invitation?: string }> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { invitation: token = "" } = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(token ? `/invitation/${token}` : homePathFor(user));

  const invitation = token ? await loadInvitationPreview(token) : null;
  if (invitation?.status === "PENDING" && !invitation.hasAccount) {
    redirect(invitationAuthPath(token, invitation));
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="text-muted-foreground text-sm" data-testid="login-subtitle">
          {invitation
            ? `${invitationLine(invitation)} Log in to see the invite and join.`
            : "Log in to your Veel account."}
        </p>
      </div>
      <LoginForm invitationToken={token} invitedEmail={invitation?.email ?? ""} />
    </div>
  );
}
