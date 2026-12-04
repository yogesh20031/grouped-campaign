import Link from "next/link";

import { CampaignBrandRole, formatCents } from "@gc/shared";
import type { CampaignSummary } from "@gc/shared";
import { Badge, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@gc/ui";

import {
  campaignDateLine,
  campaignHref,
  campaignTitle,
  campaignTypeLabel,
  isDraft,
  statusBadgeOf,
} from "../_lib/campaign-display";
import { CampaignAvatars } from "./CampaignAvatars";
import { CampaignCardMenu } from "./CampaignCardMenu";

const COLUMNS = [
  { label: "Campaign", className: "w-[24%]" },
  { label: "Status", className: "w-[12%]" },
  { label: "Type", className: "w-[15%]" },
  { label: "Creators", className: "w-[19%]" },
  { label: "Rewards", className: "w-[11%]" },
  { label: "Videos", className: "w-[9%]" },
  { label: "Actions", className: "w-[10%] text-right" },
];

export function CampaignTableView({ campaigns }: { campaigns: CampaignSummary[] }) {
  return (
    <div className="border-border overflow-x-auto rounded-2xl border">
      <Table className="min-w-[960px] table-fixed">
        <TableHeader>
          <TableRow className="bg-primary/10 hover:bg-primary/10">
            {COLUMNS.map((column) => (
              <TableHead key={column.label} className={column.className}>
                {column.label}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => (
            <CampaignTableRow key={campaign.id} campaign={campaign} />
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function CampaignTableRow({ campaign }: { campaign: CampaignSummary }) {
  const badge = statusBadgeOf(campaign.status);
  const dateLine = campaignDateLine(campaign);
  const title = campaignTitle(campaign.name);
  const hasMenu = isDraft(campaign) && campaign.role === CampaignBrandRole.ORGANIZER;

  return (
    <TableRow className="hover:bg-primary/10 h-16" data-testid={`campaign-row-${campaign.id}`}>
      <TableCell>
        <Link href={campaignHref(campaign)} className="flex min-w-0 flex-col">
          <span className="truncate font-medium">{title}</span>
          {dateLine && <span className="text-muted-foreground text-xs">{dateLine}</span>}
        </Link>
      </TableCell>
      <TableCell>
        <Badge variant={badge.variant}>{badge.label}</Badge>
      </TableCell>
      <TableCell className="text-sm">{campaignTypeLabel(campaign)}</TableCell>
      <TableCell>
        {campaign.creatorCount > 0 ? (
          <CampaignAvatars creators={campaign.creators} total={campaign.creatorCount} />
        ) : (
          <span className="text-muted-foreground text-sm">Waiting for creators</span>
        )}
      </TableCell>
      <TableCell className="text-sm">
        {campaign.totalFeeCents > 0 ? formatCents(campaign.totalFeeCents) : "-"}
      </TableCell>
      <TableCell className="text-sm">
        {campaign.videoCount > 0 ? campaign.videoCount : "-"}
      </TableCell>
      <TableCell className="text-right">
        {hasMenu && (
          <CampaignCardMenu campaignId={campaign.id} title={title} />
        )}
      </TableCell>
    </TableRow>
  );
}
