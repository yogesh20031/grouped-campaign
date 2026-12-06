"use client";

import { useState, useTransition } from "react";

import { Button } from "@gc/ui";

import { buyPlanAction } from "../actions";

type BuyPlanButtonProps = { planType: string; planName: string; next: string; isCurrent: boolean };

export function BuyPlanButton({ planType, planName, next, isCurrent }: BuyPlanButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  const buy = () =>
    startTransition(async () => {
      const result = await buyPlanAction(planType, next);
      setMessage(result.message);
    });

  return (
    <div className="space-y-2">
      <Button
        className="w-full rounded-full"
        onClick={buy}
        disabled={isPending || isCurrent}
        dataTestId={`buy-plan-${planType}`}
      >
        {isCurrent ? "Your plan" : isPending ? "Buying…" : `Buy ${planName}`}
      </Button>
      {message && (
        <p className="text-destructive text-sm" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
