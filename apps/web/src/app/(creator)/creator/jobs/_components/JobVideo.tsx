import dayjs from "dayjs";

import type { CreatorJob, JobVideo as JobVideoView } from "@gc/shared";
import { Badge, VideoPlayer } from "@gc/ui";

import { videoReviewBadge } from "../_lib/job-display";
import { VideoUploader } from "./VideoUploader";

type JobVideoProps = { job: CreatorJob; uploadsEnabled: boolean };

export function JobVideo({ job, uploadsEnabled }: JobVideoProps) {
  return (
    <section className="border-border space-y-3 border-t pt-4" aria-label="Your video">
      <h3 className="text-sm font-semibold">Your video</h3>
      {job.video && <SubmittedVideo video={job.video} />}
      {job.canUpload && uploadsEnabled && (
        <VideoUploader jobId={job.id} isNewVersion={job.video !== null} />
      )}
      {job.canUpload && !uploadsEnabled && (
        <p className="text-muted-foreground text-sm" data-testid="uploads-off">
          Video uploads aren&apos;t switched on yet. Check back soon.
        </p>
      )}
    </section>
  );
}

function SubmittedVideo({ video }: { video: JobVideoView }) {
  const badge = videoReviewBadge(video.reviewStatus);
  return (
    <div className="space-y-3" data-testid="submitted-video">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium">{video.fileName}</span>
        <span className="text-muted-foreground">Version {video.version}</span>
        {video.submittedAt && (
          <span className="text-muted-foreground">
            · Submitted {dayjs(video.submittedAt).format("MMM DD, YYYY")}
          </span>
        )}
        <Badge variant={badge.variant} data-testid="video-review-status">
          {badge.label}
        </Badge>
      </div>
      {video.playbackUrl && (
        <VideoPlayer
          src={video.playbackUrl}
          className="aspect-video max-w-md overflow-hidden rounded-xl"
          dataTestId="submitted-video-player"
        />
      )}
      {video.revisionNotes.length > 0 && (
        <ul className="space-y-2" aria-label="Requested changes">
          {video.revisionNotes.map((note) => (
            <li key={note.brandName} className="bg-muted/50 space-y-1 rounded-xl p-3">
              <p className="text-muted-foreground text-xs font-medium">
                {note.brandName} asked for changes
              </p>
              <p className="text-sm whitespace-pre-line">{note.message || "No details given."}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
