import { formatCents } from "@gc/shared";
import type { BrandInvitation } from "@gc/shared";
import { Badge, Card, CardContent } from "@gc/ui";

import { InvitationAnswerButtons } from "./InvitationAnswerButtons";

export function InvitationCard({ invitation }: { invitation: BrandInvitation }) {
  const { campaign } = invitation;
  const otherBrands =
    campaign.otherBrandNames.length > 0 ? `, with ${campaign.otherBrandNames.join(", ")}` : "";
  return (
    <Card data-testid={`invitation-${campaign.name}`}>
      <CardContent className="space-y-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">{campaign.name || "Untitled campaign"}</h2>
            <p className="text-muted-foreground text-sm">
              {campaign.organizerName} invited you to a grouped campaign{otherBrands}.
            </p>
          </div>
          <Badge variant="secondary">Grouped campaign</Badge>
        </div>
        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
          <InvitationFact label="Your share" value={formatCents(campaign.shareCents)} />
          <InvitationFact label="Total creator fee" value={formatCents(campaign.totalFeeCents)} />
          <InvitationFact label="Creators" value={String(campaign.creatorCount)} />
        </dl>
        {campaign.description && (
          <p className="text-sm whitespace-pre-line">{campaign.description}</p>
        )}
        <InvitationAnswerButtons invitationId={invitation.id} />
      </CardContent>
    </Card>
  );
}

function InvitationFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="font-semibold">{value}</dd>
    </div>
  );
}
