import { Title } from "@gc/ui";

import { requireBrand } from "@/lib/session";

import { PlanPicker } from "./_components/PlanPicker";
import { ProductSummary } from "./_components/ProductSummary";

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
      <PlanPicker
        currentPlanType={business.planType}
        next={next}
        productSummary={<ProductSummary />}
      />
    </div>
  );
}
