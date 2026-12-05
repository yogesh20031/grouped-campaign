import { formatCents } from "@gc/shared";
import type { CreatorJob } from "@gc/shared";
import { Badge, Card, CardContent } from "@gc/ui";

import {
  canAnswerJob,
  jobBrandLine,
  jobEndLine,
  jobStatusBadge,
  showsVideoSection,
} from "../_lib/job-display";
import { JobAnswerButtons } from "./JobAnswerButtons";
import { JobVideo } from "./JobVideo";

export function JobCard({ job, uploadsEnabled }: { job: CreatorJob; uploadsEnabled: boolean }) {
  const badge = jobStatusBadge(job.status);

  return (
    <li data-testid={`job-${job.campaignId}`}>
      <Card>
        <CardContent className="space-y-4 p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">{job.campaignName || "Untitled Campaign"}</h2>
              <p className="text-muted-foreground text-sm">{jobBrandLine(job)}</p>
            </div>
            <Badge variant={badge.variant} data-testid="job-status">
              {badge.label}
            </Badge>
          </div>

          <dl className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <div className="flex gap-1">
              <dt className="text-muted-foreground">Reward</dt>
              <dd className="font-medium">{formatCents(job.rewardCents)}/video</dd>
            </div>
            <div className="flex gap-1">
              <dt className="sr-only">End date</dt>
              <dd className="text-muted-foreground">{jobEndLine(job)}</dd>
            </div>
          </dl>

          {job.description && <p className="text-sm">{job.description}</p>}

          {job.videoScripts.length > 0 && <JobVideoScripts scripts={job.videoScripts} />}

          {canAnswerJob(job) && <JobAnswerButtons jobId={job.id} />}

          {showsVideoSection(job) && <JobVideo job={job} uploadsEnabled={uploadsEnabled} />}
        </CardContent>
      </Card>
    </li>
  );
}

function JobVideoScripts({ scripts }: { scripts: CreatorJob["videoScripts"] }) {
  return (
    <section className="space-y-2">
      <h3 className="text-sm font-semibold">Video scripts</h3>
      <ul className="space-y-2">
        {scripts.map((host) => (
          <li key={host.brandName} className="bg-muted/50 space-y-1 rounded-xl p-3">
            <p className="text-muted-foreground text-xs font-medium">{host.brandName}</p>
            <p className="text-sm whitespace-pre-line">{host.script}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
