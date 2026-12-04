import { ArrowRight, Megaphone } from "lucide-react";

import { Button, Card } from "@gc/ui";

import { createCampaignAction } from "@/app/(wizard)/onboarding/actions";

const UGC_STEPS = [
  {
    title: "Set your campaign",
    description:
      "Define goals, budget, target niche, content requirements, and usage rights upfront.",
  },
  {
    title: "Find the right creators",
    description: "Choose the creators you want and set a reward per creator based on your budget.",
  },
  {
    title: "Collect authentic videos",
    description:
      "Creators submit authentic video with real product experience. Review, approve, or request revisions.",
  },
  {
    title: "Publish & scale",
    description:
      "Publish approved content to socials or other channels and track results in real time.",
  },
];

export function CampaignsEmptyState() {
  return (
    <Card className="grid gap-8 p-6 md:grid-cols-2 md:p-10" data-testid="campaigns-empty">
      <ol className="space-y-5">
        {UGC_STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-4">
            <span className="bg-primary/10 text-primary flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
              {index + 1}
            </span>
            <div>
              <p className="font-medium">{step.title}</p>
              <p className="text-muted-foreground text-sm">{step.description}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-col items-center justify-center gap-6 text-center">
        <div className="border-primary/40 flex size-32 items-center justify-center rounded-full border-2 border-dashed">
          <Megaphone className="text-primary size-12" aria-hidden />
        </div>
        <p className="max-w-xs font-medium">
          Launch your first campaign and start reaching creators today.
        </p>
        <form action={createCampaignAction}>
          <Button type="submit" dataTestId="empty-create-campaign">
            Create new campaign
            <ArrowRight className="size-4" />
          </Button>
        </form>
      </div>
    </Card>
  );
}
