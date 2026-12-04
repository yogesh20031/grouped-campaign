import { formatCents } from "@gc/shared";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@gc/ui";

import { StatRow } from "../_components/StatRow";
import { StatusPill } from "../_components/StatusPill";
import { loadOverviewCampaign } from "../_lib/load-overview";
import { ACCEPTED_CREATOR_STATUSES, creatorStatusMeta } from "../_lib/status-meta";

type CreatorsPageProps = { params: Promise<{ campaignId: string }> };

const COLUMNS = [
  { label: "Creator", className: "w-80" },
  { label: "Status", className: "w-56" },
  { label: "Rewards", className: "w-64" },
];

export default async function CreatorsPage({ params }: CreatorsPageProps) {
  const { campaignId } = await params;
  const { creators } = await loadOverviewCampaign(campaignId);
  const countOf = (statuses: string[]) =>
    creators.filter((creator) => statuses.includes(creator.status)).length;

  const stats = [
    { label: "Required Creators", count: creators.length },
    { label: "Accepted Invites", count: countOf(ACCEPTED_CREATOR_STATUSES) },
    { label: "Completed Submissions", count: countOf(["COMPLETED"]) },
    { label: "Awaiting Responses", count: countOf(["NEW"]) },
    { label: "Declined Creators", count: countOf(["DECLINED"]) },
  ];

  return (
    <div className="space-y-6 pb-10">
      <StatRow stats={stats} />
      {creators.length === 0 ? (
        <div className="py-12 text-center">
          <p className="font-medium">No creators found</p>
          <p className="text-muted-foreground text-sm">No creators available for this campaign.</p>
        </div>
      ) : (
        <div className="border-border overflow-x-auto rounded-2xl border">
          <Table>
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
              {creators.map((creator) => (
                <TableRow
                  key={creator.creatorUserId}
                  data-testid={`creator-row-${creator.displayName}`}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        {creator.avatarUrl && (
                          <AvatarImage src={creator.avatarUrl} alt={creator.displayName} />
                        )}
                        <AvatarFallback className="bg-primary/5 text-primary text-xs">
                          {creator.displayName[0] ?? "?"}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {creator.displayName || "Unknown Creator"}
                        </p>
                        <p className="text-muted-foreground truncate text-xs">
                          {[
                            creator.location,
                            creator.followerRange && `~${creator.followerRange} followers`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusPill meta={creatorStatusMeta(creator.status)} />
                  </TableCell>
                  <TableCell>
                    {creator.rewardCents > 0 ? (
                      <span className="font-medium">
                        {formatCents(creator.rewardCents)}
                        <span className="text-muted-foreground text-sm font-normal">/video</span>
                      </span>
                    ) : (
                      "–"
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
