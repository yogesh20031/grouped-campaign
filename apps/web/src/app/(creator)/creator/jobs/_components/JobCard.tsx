import { MoneyBag02Icon, SquareLock02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

import { formatCents } from "@gc/shared";
import type { CreatorJob } from "@gc/shared";
// The "@gc/ui" entry is a client module; this one is safe to call from a server component.
import { cn } from "@gc/ui/utils";

import { canAnswerJob, jobBrandLine, jobEndLine, jobStatusLabel } from "../_lib/job-display";

type JobCardProps = { job: CreatorJob; href: string };

// One collab in the list, like Veel's app: who it's with, where it stands and the reward. Tapping it
// opens the collab detail, where the creator accepts and uploads.
export function JobCard({ job, href }: JobCardProps) {
  return (
    <li data-testid={`job-${job.campaignId}`}>
      <Link
        href={href}
        className="border-border/60 from-primary/15 via-card to-card hover:border-primary/40 block rounded-3xl border bg-linear-to-br p-4 transition-colors"
      >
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
              canAnswerJob(job) ? "text-primary font-medium" : "text-muted-foreground",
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
      </Link>
    </li>
  );
}

const brandInitial = (job: CreatorJob) =>
  (job.brandNames[0] ?? job.campaignName).charAt(0).toUpperCase();
