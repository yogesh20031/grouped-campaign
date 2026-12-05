import { Video } from "lucide-react";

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

import { ContentStatusFilter } from "../_components/ContentStatusFilter";
import { StatRow } from "../_components/StatRow";
import { StatusPill } from "../_components/StatusPill";
import { WatchVideoButton } from "../_components/WatchVideoButton";
import { CONTENT_FILTERS, contentFilterSchema } from "../_lib/content-filters";
import { loadCampaignVideos } from "../_lib/load-overview";
import { VIDEO_STATUS } from "../_lib/status-meta";

type ContentPageProps = {
  params: Promise<{ campaignId: string }>;
  searchParams: Promise<{ status?: string }>;
};

const COLUMNS = [
  { label: "Content", className: "w-72" },
  { label: "Creator", className: "w-44" },
  { label: "Status", className: "w-44" },
  { label: "Video", className: "w-32" },
];

export default async function ContentPage({ params, searchParams }: ContentPageProps) {
  const [{ campaignId }, { status }] = await Promise.all([params, searchParams]);
  const filter = contentFilterSchema.parse(status);
  const { ok, videos } = await loadCampaignVideos(campaignId);
  const filterStatus = CONTENT_FILTERS.find((item) => item.value === filter)?.status ?? null;
  const shown = filterStatus ? videos.filter((video) => video.status === filterStatus) : videos;
  const countOf = (value: string) => videos.filter((video) => video.status === value).length;

  const stats = [
    { label: "Received Videos", count: videos.length },
    { label: "Pending Reviews", count: countOf("PENDING") },
    { label: "Approved Videos", count: countOf("APPROVED") },
    { label: "Revision Requested", count: countOf("REVISION") },
  ];

  return (
    <div className="space-y-6 pb-10">
      <StatRow stats={stats} />
      <section className="flex min-w-0 flex-col gap-4">
        <header className="flex items-center">
          <ContentStatusFilter value={filter} />
        </header>
        {!ok && (
          <div className="py-12 text-center">
            <p className="font-medium">Couldn&apos;t load campaign videos</p>
            <p className="text-muted-foreground text-sm">
              Something went wrong while fetching this campaign&apos;s videos.
            </p>
          </div>
        )}
        {ok && shown.length === 0 && <ContentEmptyState isFiltered={filter !== "all"} />}
        {shown.length > 0 && (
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
                {shown.map((video) => (
                  <TableRow key={video.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="bg-muted flex size-[74px] shrink-0 items-center justify-center rounded-xl">
                          <Video className="text-muted-foreground size-5" aria-hidden />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{video.fileName || "Video Title"}</p>
                          <p className="text-muted-foreground text-xs">Version {video.version}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="size-12">
                          {video.creatorAvatarUrl && (
                            <AvatarImage src={video.creatorAvatarUrl} alt={video.creatorName} />
                          )}
                          <AvatarFallback className="bg-primary/5 text-primary">
                            {video.creatorName[0] ?? "?"}
                          </AvatarFallback>
                        </Avatar>
                        <span className="truncate text-sm">
                          {video.creatorName || "Unknown Creator"}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <StatusPill meta={VIDEO_STATUS[video.status]} />
                    </TableCell>
                    <TableCell>
                      {video.playbackUrl && (
                        <WatchVideoButton
                          src={video.playbackUrl}
                          title={video.fileName || "Video"}
                          description={`${video.creatorName || "Creator"} · Version ${video.version}`}
                          testId={`watch-video-${video.creatorName}`}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}

function ContentEmptyState({ isFiltered }: { isFiltered: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-center" data-testid="content-empty">
      <Video className="text-muted-foreground size-8" aria-hidden />
      <p className="font-medium">
        {isFiltered ? "No videos match your filters" : "No campaign videos yet"}
      </p>
      <p className="text-muted-foreground text-sm">
        {isFiltered
          ? "Try adjusting or removing some filters to see more results."
          : "Videos submitted by creators will appear here once your campaigns receive submissions."}
      </p>
    </div>
  );
}
