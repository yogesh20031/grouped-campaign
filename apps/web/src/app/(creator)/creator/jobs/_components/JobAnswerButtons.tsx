"use client";

import { useState, useTransition } from "react";

import type { CreatorJobAnswer } from "@gc/shared";
import { Button } from "@gc/ui";

import { answerJobAction } from "../actions";

// Smaller than the "sm" button so the actions sit quietly inside a phone-sized card.
const COMPACT_BUTTON_CLASSES = "h-7 px-3 text-xs";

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
        <p className="text-destructive text-xs" role="alert">
          {message}
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          className={COMPACT_BUTTON_CLASSES}
          onClick={() => answer("accept")}
          disabled={isPending}
          dataTestId="accept-job"
        >
          {pendingAnswer === "accept" ? "Accepting…" : "Accept job"}
        </Button>
        <Button
          size="sm"
          className={COMPACT_BUTTON_CLASSES}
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
