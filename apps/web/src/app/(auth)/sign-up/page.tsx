import { redirect } from "next/navigation";

import { getSessionUser, homePathFor } from "@/lib/session";

import { SignUpForm } from "../_components/SignUpForm";

type SignUpPageProps = { searchParams: Promise<{ invitation?: string }> };

export default async function SignUpPage({ searchParams }: SignUpPageProps) {
  const { invitation = "" } = await searchParams;
  const user = await getSessionUser();
  if (user) redirect(invitation ? `/invitation/${invitation}` : homePathFor(user));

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
      <SignUpForm invitationToken={invitation} />
    </div>
  );
}
