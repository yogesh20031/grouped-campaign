import { MoneyBag02Icon, SquareLock02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { formatCents } from "@gc/shared";
import type { CreatorJob } from "@gc/shared";
// The "@gc/ui" entry is a client module; this one is safe to call from a server component.
import { cn } from "@gc/ui/utils";

import {
  canAnswerJob,
  jobBrandLine,
  jobEndLine,
  jobStatusLabel,
  showsVideoSection,
} from "../_lib/job-display";
import { JobAnswerButtons } from "./JobAnswerButtons";
import { JobVideo } from "./JobVideo";

export function JobCard({ job, uploadsEnabled }: { job: CreatorJob; uploadsEnabled: boolean }) {
  const isAwaitingAnswer = canAnswerJob(job);
  const hasDetails =
    Boolean(job.description) ||
    job.videoScripts.length > 0 ||
    isAwaitingAnswer ||
    showsVideoSection(job);

  return (
    <li data-testid={`job-${job.campaignId}`}>
      <article className="border-border/60 from-primary/15 via-card to-card rounded-3xl border bg-linear-to-br p-4">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="bg-primary text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-full text-base font-medium"
          >
            {brandInitial(job)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-sm font-semibold">
              {job.campaignName || "Untitled Campaign"}
            </h2>
            <p className="text-muted-foreground mt-0.5 flex items-center gap-1 text-xs">
              <HugeiconsIcon
                icon={job.isGrouped ? UserGroupIcon : SquareLock02Icon}
                className="size-3.5 shrink-0"
              />
              <span className="truncate">{jobBrandLine(job)}</span>
            </p>
          </div>
          <span
            data-testid="job-status"
            className={cn(
              "shrink-0 text-xs",
              isAwaitingAnswer ? "text-primary font-medium" : "text-muted-foreground",
            )}
          >
            {jobStatusLabel(job.status)}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
          <p className="flex items-center gap-1.5 text-sm font-medium whitespace-nowrap">
            <HugeiconsIcon icon={MoneyBag02Icon} className="text-muted-foreground size-4" />
            {formatCents(job.rewardCents)}
            <span className="text-muted-foreground text-xs font-normal">/ video</span>
          </p>
          <p className="text-muted-foreground text-xs whitespace-nowrap">{jobEndLine(job)}</p>
        </div>

        {hasDetails && (
          <div className="border-border/60 mt-4 space-y-3 border-t pt-4">
            {job.description && <p className="text-muted-foreground text-xs">{job.description}</p>}
            {job.videoScripts.length > 0 && <JobVideoScripts scripts={job.videoScripts} />}
            {isAwaitingAnswer && <JobAnswerButtons jobId={job.id} />}
            {showsVideoSection(job) && <JobVideo job={job} uploadsEnabled={uploadsEnabled} />}
          </div>
        )}
      </article>
    </li>
  );
}

function JobVideoScripts({ scripts }: { scripts: CreatorJob["videoScripts"] }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold">Video scripts</h3>
      <ul className="space-y-2">
        {scripts.map((host) => (
          <li key={host.brandName} className="bg-primary/10 space-y-0.5 rounded-2xl p-3">
            <p className="text-muted-foreground text-[0.6875rem] font-medium">{host.brandName}</p>
            <p className="text-xs whitespace-pre-line">{host.script}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

const brandInitial = (job: CreatorJob) =>
  (job.brandNames[0] ?? job.campaignName).charAt(0).toUpperCase();
