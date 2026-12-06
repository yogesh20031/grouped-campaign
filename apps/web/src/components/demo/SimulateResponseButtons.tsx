"use client";

import { useState, useTransition } from "react";

import { Button } from "@gc/ui";

import { simulateBrandResponseAction } from "@/lib/demo-actions";

type SimulateResponseButtonsProps = { campaignId: string; brandName: string };

// Demo mode only: answer an invite as this brand without switching to it.
export function SimulateResponseButtons({ campaignId, brandName }: SimulateResponseButtonsProps) {
  const [isPending, startSimulate] = useTransition();
  const [error, setError] = useState("");

  const simulate = (response: "accept" | "decline") =>
    startSimulate(async () => {
      const result = await simulateBrandResponseAction(campaignId, brandName, response);
      setError(result.ok ? "" : result.message);
    });

  return (
    <div className="mt-2 space-y-1">
      <div className="flex flex-wrap gap-1">
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() => simulate("accept")}
          dataTestId={`simulate-accept-${brandName}`}
        >
          Simulate accept
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={isPending}
          onClick={() => simulate("decline")}
          dataTestId={`simulate-decline-${brandName}`}
        >
          Simulate decline
        </Button>
      </div>
      {error && (
        <p className="text-destructive text-xs" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
