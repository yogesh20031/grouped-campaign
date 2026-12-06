"use client";

import { useState, useTransition } from "react";

import { VIDEO_REJECTION_REASONS } from "@gc/shared";
import type { VideoRejectionReasonId } from "@gc/shared";
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from "@gc/ui";

import { rejectVideoAction } from "../actions";

export function RejectionDialog({ videoId }: { videoId: string }) {
  const [open, setOpen] = useState(false);
  const [reasons, setReasons] = useState<VideoRejectionReasonId[]>([]);
  const [otherReason, setOtherReason] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const othersPicked = reasons.includes("OTHERS");

  const toggle = (id: VideoRejectionReasonId, checked: boolean) => {
    setError("");
    setReasons((current) =>
      checked ? [...current, id] : current.filter((reason) => reason !== id),
    );
  };

  const submit = () => {
    if (reasons.length === 0) return setError("Select at least one reason");
    startTransition(async () => {
      const result = await rejectVideoAction(videoId, { reasons, otherReason });
      if (!result.ok) return setError(result.message);
      setOpen(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild dataTestId="reject-video">
        <Button
          variant="outline"
          className="text-destructive rounded-full"
          dataTestId="reject-video-button"
        >
          Reject
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject Video</DialogTitle>
          <DialogDescription>
            Select the reason(s) for rejecting this video. It&apos;s rejected for every brand in
            this campaign, and the creator can upload a new version for everyone to review again.
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-3">
          {VIDEO_REJECTION_REASONS.map((reason) => (
            <li key={reason.id} className="flex items-start gap-3">
              <Checkbox
                id={`reason-${reason.id}`}
                checked={reasons.includes(reason.id)}
                onCheckedChange={(checked) => toggle(reason.id, checked === true)}
                className="mt-0.5"
                dataTestId={`reject-reason-${reason.id}`}
              />
              <Label htmlFor={`reason-${reason.id}`} className="flex flex-col items-start gap-0.5">
                <span>{reason.label}</span>
                <span className="text-muted-foreground text-xs font-normal">
                  {reason.description}
                </span>
              </Label>
            </li>
          ))}
        </ul>
        {othersPicked && (
          <div className="space-y-2">
            <Label htmlFor="reject-other">Specify reason</Label>
            <Input
              id="reject-other"
              value={otherReason}
              onChange={(event) => {
                setError("");
                setOtherReason(event.target.value);
              }}
              placeholder="Type reason..."
              maxLength={500}
              dataTestId="reject-other-reason"
            />
          </div>
        )}
        {error && (
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)} dataTestId="reject-cancel">
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={submit}
            disabled={isPending}
            dataTestId="reject-submit"
          >
            {isPending ? "Rejecting…" : "Reject"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
