import { redirect } from "next/navigation";

import { getSessionUser, homePathFor } from "@/lib/session";

import { LoginForm } from "../_components/LoginForm";

type LoginPageProps = { searchParams: Promise<{ invitation?: string }> };

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { invitation = "" } = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(invitation ? `/invitation/${invitation}` : homePathFor(user));

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Welcome back</h1>
        <p className="text-muted-foreground text-sm">Log in to your Veel account.</p>
      </div>
      <LoginForm invitationToken={invitation} />
    </div>
  );
}
