import Link from "next/link";
import { redirect } from "next/navigation";

import { UserRole } from "@gc/shared";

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
    <div className="space-y-6" data-testid="brand-auth">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="text-muted-foreground text-sm" data-testid="login-subtitle">
          {invitation
            ? `${invitationLine(invitation)} Log in to see the invite and join.`
            : "Log in to your brand account."}
        </p>
      </div>
      <LoginForm
        role={UserRole.BUSINESS}
        invitationToken={token}
        defaultEmail={invitation?.email ?? ""}
        footer={
          <>
            New brand on Veel?{" "}
            <Link
              href={token ? `/sign-up?invitation=${token}` : "/sign-up"}
              className="text-primary font-medium"
            >
              Sign up
            </Link>
          </>
        }
      />
    </div>
  );
}
