import Link from "next/link";
import { redirect } from "next/navigation";

import { Alert, AlertDescription, AlertTitle, Button, Card, CardContent } from "@gc/ui";

import { logoutAction } from "@/app/(auth)/actions";
import { invitationAuthPath, loadInvitationPreview } from "@/lib/invitation";
import { getSessionUser } from "@/lib/session";

import { InvitationDetails } from "./_components/InvitationDetails";
import { InvitationResponse } from "./_components/InvitationResponse";

type InvitationPageProps = { params: Promise<{ token: string }> };

const CLOSED_MESSAGES = {
  ACCEPTED: "This invite has been accepted.",
  DECLINED: "This invite was declined.",
  EXPIRED: "This invite has expired. Ask the brand that invited you to send a new one.",
  REVOKED: "This invite was cancelled by the brand that sent it.",
} as const;

export default async function InvitationPage({ params }: InvitationPageProps) {
  const { token } = await params;
  const invitation = await loadInvitationPreview(token);

  if (!invitation) {
    return (
      <Alert variant="destructive" data-testid="invitation-invalid">
        <AlertTitle>This invite link isn&apos;t valid</AlertTitle>
        <AlertDescription>
          Check the link in your email, or ask the brand that invited you to send it again.
        </AlertDescription>
      </Alert>
    );
  }

  const user = await getSessionUser();
  if (!user && invitation.status === "PENDING") redirect(invitationAuthPath(token, invitation));
  const isInvitedUser = user?.email.toLowerCase() === invitation.email.toLowerCase();

  return (
    <Card>
      <CardContent className="space-y-6 p-6">
        <InvitationDetails invitation={invitation} />

        {invitation.status !== "PENDING" && (
          <Alert data-testid="invitation-closed">
            <AlertDescription>{CLOSED_MESSAGES[invitation.status]}</AlertDescription>
          </Alert>
        )}
        {invitation.status === "ACCEPTED" && isInvitedUser && (
          <Button asChild className="w-full" dataTestId="go-to-campaigns">
            <Link href="/campaigns">Go to your campaigns</Link>
          </Button>
        )}

        {invitation.status === "PENDING" && user && !isInvitedUser && (
          <div className="space-y-3" data-testid="invitation-wrong-account">
            <p className="text-muted-foreground text-sm">
              This invite was sent to{" "}
              <span className="text-foreground font-medium">{invitation.email}</span>, but
              you&apos;re logged in as {user.email}. Log out and log in with the invited email to
              respond.
            </p>
            <form action={logoutAction}>
              <Button
                type="submit"
                variant="outline"
                className="w-full"
                dataTestId="invitation-log-out"
              >
                Log out
              </Button>
            </form>
          </div>
        )}

        {invitation.status === "PENDING" && isInvitedUser && <InvitationResponse token={token} />}
      </CardContent>
    </Card>
  );
}
