"use client";

import { useState, useTransition } from "react";

import { Button } from "@gc/ui";

import { answerInvitationAction } from "../actions";

export function InvitationAnswerButtons({ invitationId }: { invitationId: string }) {
  const [isPending, startAnswer] = useTransition();
  const [error, setError] = useState("");

  const answer = (choice: "accept" | "decline") =>
    startAnswer(async () => {
      const result = await answerInvitationAction(invitationId, choice);
      setError(result.ok ? "" : result.message);
    });

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Button
          disabled={isPending}
          onClick={() => answer("accept")}
          dataTestId="invitation-accept"
        >
          Accept and join
        </Button>
        <Button
          variant="outline"
          disabled={isPending}
          onClick={() => answer("decline")}
          dataTestId="invitation-decline"
        >
          Decline
        </Button>
      </div>
      {error && (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
