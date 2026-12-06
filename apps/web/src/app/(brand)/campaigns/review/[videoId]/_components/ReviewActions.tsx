"use client";

import { DollarSign, Download } from "lucide-react";
import { useState, useTransition } from "react";

import { formatCents } from "@gc/shared";
import type { VideoReview } from "@gc/shared";
import { Button } from "@gc/ui";

import { approveVideoAction, payVideoAction } from "../actions";
import { LockedShareButton } from "./LockedShareButton";
import { RejectionDialog } from "./RejectionDialog";
import { RevisionDialog } from "./RevisionDialog";
import { ShareVideoButton } from "./ShareVideoButton";

type ReviewActionsProps = { video: VideoReview; brandName: string };

export function ReviewActions({ video, brandName }: ReviewActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [busy, setBusy] = useState<"approve" | "pay" | null>(null);
  const [message, setMessage] = useState("");
  const inReview = video.status === "PENDING";

  const run = (kind: "approve" | "pay") => {
    setBusy(kind);
    startTransition(async () => {
      const result =
        kind === "approve" ? await approveVideoAction(video.id) : await payVideoAction(video.id);
      setMessage(result.ok ? "" : result.message);
      setBusy(null);
    });
  };

  const hasActions = inReview || video.canPay || video.downloadUrl !== null;
  if (!hasActions) return null;

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
        {inReview && (
          <RevisionDialog videoId={video.id} limitReached={video.revisionLimitReached} />
        )}
        {video.canReject && <RejectionDialog videoId={video.id} />}
        {video.canApprove && (
          <Button
            className="rounded-full"
            onClick={() => run("approve")}
            disabled={isPending}
            dataTestId="approve-video"
          >
            {busy === "approve" ? "Approving…" : "Approve"}
          </Button>
        )}
        {video.canPay && (
          <Button
            variant="secondary"
            className="rounded-full"
            onClick={() => run("pay")}
            disabled={isPending}
            dataTestId="pay-video"
          >
            <DollarSign className="size-4" aria-hidden />
            {busy === "pay" ? "Paying…" : `Pay ${formatCents(video.amountCents)}`}
          </Button>
        )}
        {video.downloadUrl && (
          <a
            href={video.downloadUrl}
            className="border-border hover:bg-muted inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2 text-sm font-medium"
            data-testid="download-video"
          >
            <Download className="size-4" aria-hidden />
            Download
          </a>
        )}
        {video.canShare && <ShareVideoButton videoId={video.id} brandName={brandName} />}
        {video.shareLocked && <LockedShareButton videoId={video.id} />}
      </div>
      {message && (
        <p className="text-destructive text-sm sm:text-right" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
