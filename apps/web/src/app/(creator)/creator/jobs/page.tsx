import { creatorJobListResponseSchema } from "@gc/shared";
import { Card, CardContent } from "@gc/ui";

import { apiFetch } from "@/lib/api";

import { JobCard } from "./_components/JobCard";

export default async function CreatorJobsPage() {
  const result = await apiFetch("/creator/jobs", { schema: creatorJobListResponseSchema });
  const jobs = result.ok ? result.data.jobs : [];
  const uploadsEnabled = result.ok && result.data.uploadsEnabled;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Jobs</h1>
        <p className="text-muted-foreground text-sm">Campaigns that brands picked you for.</p>
      </div>
      {!result.ok && (
        <p className="text-destructive text-sm" role="alert">
          {result.message}
        </p>
      )}
      {result.ok && jobs.length === 0 && (
        <Card>
          <CardContent className="space-y-1 p-10 text-center">
            <p className="font-medium">No jobs yet</p>
            <p className="text-muted-foreground text-sm">
              When a brand picks you for a campaign, it shows up here.
            </p>
          </CardContent>
        </Card>
      )}
      {jobs.length > 0 && (
        <ul className="space-y-4" aria-label="Your jobs">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} uploadsEnabled={uploadsEnabled} />
          ))}
        </ul>
      )}
    </div>
  );
}
