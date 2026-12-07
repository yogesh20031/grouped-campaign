import { creatorJobListResponseSchema } from "@gc/shared";

import { apiFetch } from "@/lib/api";

import { CreatorPageHeader } from "../../_components/CreatorPageHeader";

import { JobCard } from "./_components/JobCard";

export default async function CreatorJobsPage() {
  const result = await apiFetch("/creator/jobs", { schema: creatorJobListResponseSchema });
  const jobs = result.ok ? result.data.jobs : [];
  const uploadsEnabled = result.ok && result.data.uploadsEnabled;

  return (
    <div>
      <CreatorPageHeader title="My Collabs" />
      {!result.ok && (
        <p className="text-destructive text-sm" role="alert">
          {result.message}
        </p>
      )}
      {result.ok && jobs.length === 0 && (
        <div className="border-border/60 bg-card space-y-1 rounded-3xl border p-8 text-center">
          <p className="text-sm font-medium">No collabs yet</p>
          <p className="text-muted-foreground text-xs">
            When a brand picks you for a campaign, it shows up here.
          </p>
        </div>
      )}
      {jobs.length > 0 && (
        <ul className="space-y-3" aria-label="Your collabs">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} uploadsEnabled={uploadsEnabled} />
          ))}
        </ul>
      )}
    </div>
  );
}
