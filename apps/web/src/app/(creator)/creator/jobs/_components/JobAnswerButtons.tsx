"use client";

import { useState, useTransition } from "react";

import type { CreatorJobAnswer } from "@gc/shared";
import { Button } from "@gc/ui";

import { answerJobAction } from "../actions";

export function JobAnswerButtons({ jobId }: { jobId: string }) {
  const [isPending, startTransition] = useTransition();
  const [pendingAnswer, setPendingAnswer] = useState<CreatorJobAnswer | null>(null);
  const [message, setMessage] = useState("");

  const answer = (choice: CreatorJobAnswer) => {
    setPendingAnswer(choice);
    startTransition(async () => {
      const result = await answerJobAction(jobId, choice);
      setMessage(result.message);
      setPendingAnswer(null);
    });
  };

  return (
    <div className="space-y-2">
      {message && (
        <p className="text-destructive text-sm" role="alert">
          {message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => answer("accept")} disabled={isPending} dataTestId="accept-job">
          {pendingAnswer === "accept" ? "Accepting…" : "Accept job"}
        </Button>
        <Button
          variant="outline"
          onClick={() => answer("decline")}
          disabled={isPending}
          dataTestId="decline-job"
        >
          {pendingAnswer === "decline" ? "Declining…" : "Decline"}
        </Button>
      </div>
    </div>
  );
}
