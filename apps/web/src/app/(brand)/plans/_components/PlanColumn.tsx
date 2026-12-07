import { Check, Coins } from "lucide-react";

import { formatCents } from "@gc/shared";
import type { BrandPlan } from "@gc/shared";
import { Badge, cn } from "@gc/ui";

type PlanColumnProps = {
  plan: BrandPlan;
  isSelected: boolean;
  isCurrent: boolean;
  onSelect: () => void;
};

// One plan in the pricing card. The whole column is the radio's label, so clicking anywhere picks it.
export function PlanColumn({ plan, isSelected, isCurrent, onSelect }: PlanColumnProps) {
  return (
    <label
      data-testid={`plan-${plan.id}`}
      className={cn(
        "-mx-3 cursor-pointer space-y-5 rounded-2xl p-3 transition-colors @2xl:mx-0 @2xl:rounded-none @2xl:px-6 @2xl:py-0 @2xl:first:pl-0 @2xl:last:pr-0 @5xl:px-8 @5xl:first:pl-8 @5xl:last:pr-0",
        isSelected
          ? "bg-primary/5 @2xl:bg-transparent"
          : "hover:bg-muted/40 @2xl:hover:bg-transparent",
      )}
    >
      <input
        type="radio"
        name="plan"
        value={plan.id}
        checked={isSelected}
        onChange={onSelect}
        className="sr-only"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase @5xl:hidden">
            {plan.name}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="flex items-baseline gap-1">
              <span className="text-4xl font-semibold tracking-tight">
                {formatCents(plan.priceCents)}
              </span>
              <span className="text-muted-foreground text-sm">/mo</span>
            </p>
            {isCurrent && <Badge variant="primarySoft">Current plan</Badge>}
          </div>
          <p className="text-primary flex items-center gap-1.5 text-sm font-medium whitespace-nowrap">
            <Coins className="size-4" aria-hidden />
            {plan.monthlyCredits} credits a month
          </p>
        </div>
        <RadioIndicator isSelected={isSelected} />
      </div>

      <div className="space-y-3">
        {plan.includes && (
          <p className="text-sm font-semibold">Everything in {plan.includes}, plus</p>
        )}
        <ul className="space-y-3">
          {plan.features.map((feature) => (
            <li key={feature} className="text-muted-foreground flex items-start gap-2.5 text-sm">
              <Check className="text-primary mt-0.5 size-4 shrink-0" aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </label>
  );
}

function RadioIndicator({ isSelected }: { isSelected: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
        isSelected ? "border-primary" : "border-border",
      )}
    >
      {isSelected && <span className="bg-primary size-3 rounded-full" />}
    </span>
  );
}
