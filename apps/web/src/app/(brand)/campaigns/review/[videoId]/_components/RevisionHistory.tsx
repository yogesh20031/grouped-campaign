import dayjs from "dayjs";
import { Clock } from "lucide-react";

import type { VideoReview } from "@gc/shared";
import { Badge } from "@gc/ui";

import { WatchVideoButton } from "@/components/WatchVideoButton";

import { revisionLabel } from "../_lib/review-display";

type Revision = VideoReview["revisionHistory"][number];

export function RevisionHistory({ revisions }: { revisions: Revision[] }) {
  if (revisions.length === 0) return null;
  return (
    <section className="space-y-4" aria-label="Revision history">
      <h3 className="text-lg font-semibold">Revision History</h3>
      <ol className="border-border space-y-6 border-l pl-6">
        {revisions.map((revision) => (
          <RevisionItem
            key={revision.id}
            revision={revision}
            label={labelOf(revision, revisions)}
          />
        ))}
      </ol>
    </section>
  );
}

function RevisionItem({ revision, label }: { revision: Revision; label: string }) {
  return (
    <li className="relative space-y-2">
      <span className="bg-primary absolute top-1.5 -left-7.5 size-3 rounded-full" aria-hidden />
      <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
        <Clock className="size-3.5" aria-hidden />
        {dayjs(revision.requestedAt).format("MMM DD, YYYY h:mm A")}
        <Badge variant={revision.kind === "REJECTION" ? "destructive" : "secondary"}>{label}</Badge>
        <span>
          · {revision.brandName} on version {revision.reviewedVersion}
        </span>
      </div>
      <p className="text-sm whitespace-pre-line">
        {revision.kind === "REJECTION" ? "Rejected" : "Revision requested"}:{" "}
        {revision.message || "No additional message provided."}
      </p>
      {revision.answer?.playbackUrl && (
        <WatchVideoButton
          src={revision.answer.playbackUrl}
          title={`Version ${revision.answer.version}`}
          description={`Uploaded after the ${label.toLowerCase()}`}
          testId={`watch-version-${revision.answer.version}`}
        />
      )}
    </li>
  );
}

// Only revision requests are numbered, since they count toward each brand's limit of three.
function labelOf(revision: Revision, revisions: Revision[]) {
  if (revision.kind === "REJECTION") return "Rejected";
  const requests = revisions.filter((entry) => entry.kind === "REVISION");
  return revisionLabel(requests.indexOf(revision));
}
