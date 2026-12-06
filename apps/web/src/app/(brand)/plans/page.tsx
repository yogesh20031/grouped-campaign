import { Check } from "lucide-react";

import { BRAND_PLANS, formatCents } from "@gc/shared";
import { Card, Title } from "@gc/ui";

import { requireBrand } from "@/lib/session";

import { BuyPlanButton } from "./_components/BuyPlanButton";

type PlansPageProps = { searchParams: Promise<{ next?: string }> };

export default async function PlansPage({ searchParams }: PlansPageProps) {
  const { business } = await requireBrand();
  const { next = "/campaigns" } = await searchParams;

  return (
    <div className="space-y-6 py-6">
      <Title
        variant="page"
        title="Plans"
        description="Pick a plan to share your campaign videos to socials. In this demo, buying switches the plan on without a charge."
      />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {BRAND_PLANS.map((plan) => (
          <Card key={plan.id} className="space-y-4 p-6" data-testid={`plan-${plan.id}`}>
            <div className="space-y-1">
              <h2 className="text-lg font-semibold">{plan.name}</h2>
              <p>
                <span className="text-2xl font-semibold">{formatCents(plan.priceCents)}</span>
                <span className="text-muted-foreground text-sm"> / month</span>
              </p>
            </div>
            <ul className="space-y-2 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
                  {feature}
                </li>
              ))}
            </ul>
            <BuyPlanButton
              planType={plan.id}
              planName={plan.name}
              next={next}
              isCurrent={business.planType === plan.id}
            />
          </Card>
        ))}
      </div>
    </div>
  );
}
