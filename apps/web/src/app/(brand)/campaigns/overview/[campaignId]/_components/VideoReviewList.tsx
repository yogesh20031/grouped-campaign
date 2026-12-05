import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { Clock, Video } from "lucide-react";

import type { CampaignVideoView } from "@gc/shared";

import { WatchVideoButton } from "./WatchVideoButton";

dayjs.extend(relativeTime);

export function VideoReviewList({ videos }: { videos: CampaignVideoView[] }) {
  if (videos.length === 0) {
    return (
      <div
        className="flex h-full flex-col items-center justify-center gap-2 py-12 text-center"
        data-testid="video-review-empty"
      >
        <Video className="text-muted-foreground size-8" aria-hidden />
        <p className="font-medium">No content in progress</p>
        <p className="text-muted-foreground text-sm">
          Videos will show up here once creators submit them for review.
        </p>
      </div>
    );
  }

  return (
    <ul className="divide-border divide-y">
      {videos.map((video) => (
        <li key={video.id} className="flex items-center gap-4 py-3">
          <div className="bg-muted flex h-16 w-24 shrink-0 items-center justify-center rounded-lg">
            <Video className="text-muted-foreground size-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium">{video.fileName || "Untitled Video"}</p>
            <p className="text-muted-foreground truncate text-sm">
              {video.creatorName || "Creator"}
            </p>
            {video.submittedAt && (
              <p className="text-muted-foreground flex items-center gap-1 text-xs">
                <Clock className="size-3" aria-hidden />
                Submitted {dayjs(video.submittedAt).fromNow()}
              </p>
            )}
          </div>
          {/* TODO: approve / request changes from a review screen (milestone 6); watching comes first. */}
          {video.playbackUrl && (
            <WatchVideoButton
              src={video.playbackUrl}
              title={video.fileName || "Video"}
              description={`${video.creatorName || "Creator"} · Version ${video.version}`}
              testId={`review-video-${video.id}`}
            />
          )}
        </li>
      ))}
    </ul>
  );
}
