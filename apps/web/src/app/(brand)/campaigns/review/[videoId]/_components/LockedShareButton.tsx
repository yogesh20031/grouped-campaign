"use client";

import { Lock, Share2 } from "lucide-react";
import Link from "next/link";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@gc/ui";

// Merope's LockedSectionOverlay wording: invited brands on the Free plan see Share, but it asks for a plan.
export function LockedShareButton({ videoId }: { videoId: string }) {
  return (
    <Dialog>
      <DialogTrigger asChild dataTestId="share-video-locked">
        <Button variant="outline" className="rounded-full" dataTestId="share-video-locked-button">
          <Share2 className="size-4" aria-hidden />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="items-center text-center">
          <Lock className="text-primary size-10" strokeWidth={1.5} aria-hidden />
          <DialogTitle>Feature Locked</DialogTitle>
          <DialogDescription>
            Upgrade your plan to access this feature. Sharing videos to Instagram, TikTok, YouTube
            and Facebook needs a Starter or Pro plan.
          </DialogDescription>
        </DialogHeader>
        <Button asChild className="w-full" dataTestId="upgrade-plan">
          <Link href={`/plans?next=/campaigns/review/${videoId}`}>Upgrade Plan</Link>
        </Button>
      </DialogContent>
    </Dialog>
  );
}
