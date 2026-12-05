"use client";

import { useState, useTransition } from "react";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Label,
  Textarea,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@gc/ui";

import { requestRevisionAction } from "../actions";

type RevisionDialogProps = { videoId: string; limitReached: boolean };

export function RevisionDialog({ videoId, limitReached }: RevisionDialogProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  if (limitReached) return <LimitReachedButton />;

  const submit = () => {
    if (text.trim() === "") return setError("Describe the changes you'd like");
    startTransition(async () => {
      const result = await requestRevisionAction(videoId, text);
      if (!result.ok) return setError(result.message);
      setText("");
      setError("");
      setOpen(false);
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild dataTestId="ask-revision">
        <Button variant="outline" className="rounded-full" dataTestId="ask-revision-button">
          Ask for Revision
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Request Changes</DialogTitle>
          <DialogDescription>
            Describe the changes you&apos;d like the content creator to make to this video
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="revision-message">Change Request</Label>
          <Textarea
            id="revision-message"
            value={text}
            onChange={(event) => {
              setError("");
              setText(event.target.value);
            }}
            placeholder="Enter your change request here"
            className="min-h-48"
            maxLength={2000}
            aria-invalid={error !== ""}
            dataTestId="revision-message"
          />
          {error && (
            <p className="text-destructive text-sm" role="alert">
              {error}
            </p>
          )}
          <p className="text-muted-foreground text-xs">
            Tip: Be specific about timestamps, sections, or elements that need changes
          </p>
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)} dataTestId="revision-cancel">
            Cancel
          </Button>
          <Button onClick={submit} disabled={isPending} dataTestId="revision-submit">
            {isPending ? "Sending…" : "Submit Request"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function LimitReachedButton() {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* A disabled button swallows hover, so the tooltip hangs off a wrapper. */}
        <span tabIndex={0} className="inline-flex">
          <Button
            variant="outline"
            className="pointer-events-none rounded-full opacity-50"
            disabled
            dataTestId="ask-revision-button"
          >
            Ask for Revision
          </Button>
        </span>
      </TooltipTrigger>
      <TooltipContent>Maximum revision request reached</TooltipContent>
    </Tooltip>
  );
}
