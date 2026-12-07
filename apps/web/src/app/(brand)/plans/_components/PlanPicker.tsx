"use client";

import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { useState } from "react";

import { BRAND_PLANS } from "@gc/shared";
import type { BrandPlan } from "@gc/shared";
import { cn } from "@gc/ui";

import { BuyPlanButton } from "./BuyPlanButton";
import { PlanColumn } from "./PlanColumn";
import { PlanComparison } from "./PlanComparison";

type PlanPickerProps = {
  currentPlanType: string;
  next: string;
  productSummary: ReactNode;
};

// Columns follow the page's container, not the viewport: beside the creator phone the main area is
// narrow even on a wide screen. Product, then one column per plan; the header row shares the template.
const WIDE_COLUMNS_CLASSES = "@5xl:grid-cols-[1.15fr_1fr_1fr]";

export function PlanPicker({ currentPlanType, next, productSummary }: PlanPickerProps) {
  const [selectedId, setSelectedId] = useState<BrandPlan["id"]>(
    () => BRAND_PLANS.find((plan) => plan.id === currentPlanType)?.id ?? BRAND_PLANS[0].id,
  );
  const [isComparing, setIsComparing] = useState(false);
  const selected = BRAND_PLANS.find((plan) => plan.id === selectedId) ?? BRAND_PLANS[0];

  return (
    <div className="space-y-4">
      <div
        aria-hidden
        className={cn(
          "text-muted-foreground hidden px-8 text-xs font-medium tracking-wider uppercase @5xl:grid",
          WIDE_COLUMNS_CLASSES,
        )}
      >
        <span>Product</span>
        {BRAND_PLANS.map((plan) => (
          <span key={plan.id} className="pl-8">
            {plan.name}
          </span>
        ))}
      </div>

      <section className="border-border bg-card rounded-3xl border p-6 sm:p-8">
        <div className="grid gap-8 @5xl:grid-cols-[1.15fr_2fr] @5xl:gap-0">
          <div className="@5xl:pr-8">{productSummary}</div>
          <div
            role="radiogroup"
            aria-label="Plans"
            className="divide-border border-border grid gap-6 @2xl:grid-cols-2 @2xl:gap-0 @2xl:divide-x @5xl:border-l"
          >
            {BRAND_PLANS.map((plan) => (
              <PlanColumn
                key={plan.id}
                plan={plan}
                isSelected={plan.id === selectedId}
                isCurrent={plan.id === currentPlanType}
                onSelect={() => setSelectedId(plan.id)}
              />
            ))}
          </div>
        </div>

        <div className="border-border mt-8 flex flex-col gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground text-sm">
            Up to <span className="text-foreground font-semibold">$20,412 a year</span> less than
            Aspire, GRIN and Upfluence (est.).
          </p>
          <button
            type="button"
            aria-expanded={isComparing}
            aria-controls="plan-comparison"
            onClick={() => setIsComparing((current) => !current)}
            className="text-primary flex items-center gap-1 text-sm font-medium"
          >
            Compare {BRAND_PLANS.map((plan) => plan.name).join(" and ")}
            <ChevronDown
              className={cn("size-4 transition-transform", isComparing && "rotate-180")}
              aria-hidden
            />
          </button>
        </div>

        {isComparing && <PlanComparison id="plan-comparison" />}
      </section>

      <div className="flex justify-end">
        <BuyPlanButton
          planType={selected.id}
          planName={selected.name}
          next={next}
          isCurrent={selected.id === currentPlanType}
        />
      </div>
    </div>
  );
}
