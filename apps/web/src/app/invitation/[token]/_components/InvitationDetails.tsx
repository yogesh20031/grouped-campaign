import dayjs from "dayjs";

import { formatCents } from "@gc/shared";
import type { InvitationPreview } from "@gc/shared";
import { Badge } from "@gc/ui";

export function InvitationDetails({ invitation }: { invitation: InvitationPreview }) {
  const { campaign } = invitation;
  const creators = `${campaign.creatorCount} creator${campaign.creatorCount === 1 ? "" : "s"}`;

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Badge variant="secondary">UGC · Grouped campaign</Badge>
        <h1 className="text-xl font-semibold" data-testid="invitation-title">
          {campaign.organizerName} invited you to “{campaign.name}”
        </h1>
        {campaign.description && (
          <p className="text-muted-foreground text-sm">{campaign.description}</p>
        )}
      </div>

      <dl className="grid grid-cols-2 gap-3">
        <DetailTile
          label="Your share"
          value={formatCents(campaign.shareCents)}
          testId="invitation-share"
        />
        <DetailTile label="Total creator fee" value={formatCents(campaign.totalFeeCents)} />
        <DetailTile label="Creators" value={creators} />
        <DetailTile
          label="Ends"
          value={campaign.endedAt ? dayjs(campaign.endedAt).format("MMM DD, YYYY") : "No end date"}
        />
      </dl>

      <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
        <li>
          Each video features {campaign.organizerName}
          {campaign.otherBrandNames.length > 0
            ? `, ${campaign.otherBrandNames.join(", ")}`
            : ""}{" "}
          and you.
        </li>
        <li>Nothing is charged now. You pay your share of each video when you approve it.</li>
        <li>Every brand in the campaign can download the approved videos.</li>
      </ul>

      <p className="text-muted-foreground text-xs">
        Sent to {invitation.email}. The link works until{" "}
        {dayjs(invitation.expiresAt).format("MMM DD, YYYY")}.
      </p>
    </div>
  );
}

function DetailTile({ label, value, testId }: { label: string; value: string; testId?: string }) {
  return (
    <div className="bg-muted/50 rounded-xl p-3">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="text-base font-semibold" data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}
