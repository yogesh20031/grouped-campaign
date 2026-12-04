import Link from "next/link";

import { Button, Card, CardContent } from "@veel-inc/monoceros";

export default function CampaignsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Campaigns</h1>
          <p className="text-muted-foreground text-sm">Create and manage your UGC campaigns.</p>
        </div>
        <Button asChild dataTestId="create-campaign-button">
          <Link href="/onboarding/basics">Create Campaign</Link>
        </Button>
      </div>
      <Card>
        <CardContent className="space-y-1 p-10 text-center">
          <p className="font-medium">No campaigns yet</p>
          <p className="text-muted-foreground text-sm">
            Create your first campaign to start working with creators.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
