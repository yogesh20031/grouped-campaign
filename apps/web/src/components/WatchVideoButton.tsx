"use client";

import { Play } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  VideoPlayer,
} from "@gc/ui";

type WatchVideoButtonProps = {
  src: string;
  title: string;
  description: string;
  testId: string;
};

// Signed storage links expire after an hour, so the page hands over a fresh one on every load.
export function WatchVideoButton({ src, title, description, testId }: WatchVideoButtonProps) {
  return (
    <Dialog>
      <DialogTrigger asChild dataTestId={testId}>
        <button
          type="button"
          className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-medium"
        >
          <Play className="size-3.5" aria-hidden />
          Watch
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-12">{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <VideoPlayer
          src={src}
          autoPlay
          className="aspect-video w-full overflow-hidden rounded-xl"
          playerClassName="object-contain"
          dataTestId="video-player"
        />
      </DialogContent>
    </Dialog>
  );
}
