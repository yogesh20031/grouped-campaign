"use client";

import { useActionState } from "react";

import { Alert, AlertDescription, Button, FieldLabel, Textarea } from "@gc/ui";

import { submitWithoutReset } from "@/helpers/submitWithoutReset";

import { acceptInvitationAction, declineInvitationAction } from "../actions";
import type { InvitationActionState } from "../actions";

const EMPTY_STATE: InvitationActionState = { message: "" };

export function InvitationResponse({ token }: { token: string }) {
  const [acceptState, acceptAction, isAccepting] = useActionState(
    acceptInvitationAction.bind(null, token),
    EMPTY_STATE,
  );
  const [declineState, declineAction, isDeclining] = useActionState(
    declineInvitationAction.bind(null, token),
    EMPTY_STATE,
  );
  const message = acceptState.message || declineState.message;
  const isBusy = isAccepting || isDeclining;

  return (
    <div className="space-y-4">
      {message && (
        <Alert variant="destructive" data-testid="invitation-error">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      <form onSubmit={submitWithoutReset(acceptAction)} className="space-y-4">
        <div className="space-y-2">
          <FieldLabel htmlFor="brief" dataTestId="invitation-brief-label">
            Your video script (Optional)
          </FieldLabel>
          <Textarea
            id="brief"
            name="brief"
            rows={3}
            maxLength={2000}
            placeholder="What should creators show about your business? e.g. Show our cinnamon buns by the window."
            dataTestId="invitation-brief-input"
          />
        </div>
        <Button type="submit" className="w-full" disabled={isBusy} dataTestId="accept-invitation">
          {isAccepting ? "Joining…" : "Accept and join campaign"}
        </Button>
      </form>
      <form action={declineAction}>
        <Button
          type="submit"
          variant="ghost"
          className="w-full"
          disabled={isBusy}
          dataTestId="decline-invitation"
        >
          Decline
        </Button>
      </form>
    </div>
  );
}
