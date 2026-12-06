import { brandInvitationsResponseSchema } from "@gc/shared";
import { Card, CardContent, Title } from "@gc/ui";

import { apiFetch } from "@/lib/api";
import { requireBrand } from "@/lib/session";

import { InvitationCard } from "./_components/InvitationCard";

export default async function BrandInvitationsPage() {
  await requireBrand();
  const result = await apiFetch("/me/invitations", { schema: brandInvitationsResponseSchema });
  const invitations = result.ok ? result.data.invitations : [];

  return (
    <div className="space-y-6">
      <Title
        variant="page"
        title="Brand Invitations"
        description="Grouped campaigns other brands invited you to. Accept to share the creators and the cost."
      />
      {invitations.length === 0 ? (
        <Card>
          <CardContent className="text-muted-foreground p-10 text-center text-sm">
            No open invitations right now.
          </CardContent>
        </Card>
      ) : (
        invitations.map((invitation) => (
          <InvitationCard key={invitation.id} invitation={invitation} />
        ))
      )}
    </div>
  );
}
