"use client";

import { useState, useTransition } from "react";

import { Button } from "@gc/ui";

import { simulateOtherBrandsPayAction } from "@/lib/demo-actions";

// Demo mode only: every other brand in the campaign approves and pays for this video.
export function SimulateOthersPayButton({ videoId }: { videoId: string }) {
  const [isPending, startSimulate] = useTransition();
  const [error, setError] = useState("");

  const simulate = () =>
    startSimulate(async () => {
      const result = await simulateOtherBrandsPayAction(videoId);
      setError(result.ok ? "" : result.message);
    });

  return (
    <div className="space-y-1">
      <Button
        variant="outline"
        className="w-full"
        disabled={isPending}
        onClick={simulate}
        dataTestId="simulate-others-pay"
      >
        {isPending ? "Simulating…" : "Simulate: other brands approve & pay"}
      </Button>
      {error && (
        <p className="text-destructive text-xs" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
