import { Card, CardContent } from "@veel-inc/monoceros";

export default function CreatorJobsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Jobs</h1>
        <p className="text-muted-foreground text-sm">Campaigns that brands picked you for.</p>
      </div>
      <Card>
        <CardContent className="space-y-1 p-10 text-center">
          <p className="font-medium">No jobs yet</p>
          <p className="text-muted-foreground text-sm">
            When a brand picks you for a campaign, it shows up here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
