import dayjs from "dayjs";
import Link from "next/link";

import { Badge } from "@gc/ui";

import { CampaignBrandRole, CampaignStatus, formatCents, WIZARD_STEPS } from "@gc/shared";
import type { CampaignSummary } from "@gc/shared";

import { sanitizeEnum } from "@/helpers";

export function CampaignRow({ campaign }: { campaign: CampaignSummary }) {
  const isDraft = campaign.status === CampaignStatus.DRAFT;
  const isOrganizer = campaign.role === CampaignBrandRole.ORGANIZER;
  const href = isDraft && isOrganizer ? `/onboarding/${campaign.id}/${WIZARD_STEPS.BASICS}` : null;

  const body = (
    <div className="bg-card flex flex-col gap-3 rounded-2xl border p-4 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="truncate font-medium">{campaign.name || "Untitled campaign"}</p>
          <Badge variant={isDraft ? "inactive" : "secondary"}>{sanitizeEnum(campaign.status)}</Badge>
          {campaign.isGrouped && <Badge variant="secondary">Grouped</Badge>}
          {!isOrganizer && <Badge variant="secondary">Invited</Badge>}
        </div>
        <p className="text-muted-foreground text-xs">
          Updated {dayjs(campaign.updatedAt).format("MMM DD, YYYY")}
        </p>
      </div>
      <dl className="text-muted-foreground flex gap-6 text-xs">
        <div>
          <dt>Creators</dt>
          <dd className="text-foreground text-sm font-medium">{campaign.creatorCount}</dd>
        </div>
        {campaign.isGrouped && (
          <div>
            <dt>Brands</dt>
            <dd className="text-foreground text-sm font-medium">{campaign.brandCount}</dd>
          </div>
        )}
        <div>
          <dt>Creator fee</dt>
          <dd className="text-foreground text-sm font-medium">{formatCents(campaign.totalFeeCents)}</dd>
        </div>
      </dl>
    </div>
  );

  return (
    <li data-testid={`campaign-row-${campaign.id}`}>
      {href ? (
        <Link href={href} className="block rounded-2xl">
          {body}
        </Link>
      ) : (
        body
      )}
    </li>
  );
}
