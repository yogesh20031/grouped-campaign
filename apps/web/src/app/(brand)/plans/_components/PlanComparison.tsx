import { Check, Minus } from "lucide-react";

import { BRAND_PLANS } from "@gc/shared";
import type { BrandPlan } from "@gc/shared";

type ComparisonRow = { label: string; valueFor: (plan: BrandPlan) => string | boolean };

// Built from the plan data: a plan has a feature if it lists it, or if it includes a plan that does.
const ROWS: ComparisonRow[] = [
  { label: "Credits each month", valueFor: (plan) => String(plan.monthlyCredits) },
  ...BRAND_PLANS.flatMap((owner) =>
    owner.features.map((feature) => ({
      label: feature,
      valueFor: (plan: BrandPlan) => plan.id === owner.id || plan.includes === owner.name,
    })),
  ),
];

export function PlanComparison({ id }: { id: string }) {
  return (
    <div id={id} className="mt-6 overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-muted-foreground border-border border-b text-left text-xs tracking-wider uppercase">
            <th className="py-3 pr-4 font-medium">Feature</th>
            {BRAND_PLANS.map((plan) => (
              <th key={plan.id} className="w-16 py-3 text-center font-medium @xl:w-28">
                {plan.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-border divide-y">
          {ROWS.map((row) => (
            <tr key={row.label}>
              <td className="py-3 pr-4">{row.label}</td>
              {BRAND_PLANS.map((plan) => (
                <td key={plan.id} className="py-3 text-center">
                  <ComparisonValue value={row.valueFor(plan)} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ComparisonValue({ value }: { value: string | boolean }) {
  if (typeof value === "string") return <span className="font-medium">{value}</span>;
  return value ? (
    <Check className="text-primary mx-auto size-4" aria-label="Included" />
  ) : (
    <Minus className="text-muted-foreground mx-auto size-4" aria-label="Not included" />
  );
}
