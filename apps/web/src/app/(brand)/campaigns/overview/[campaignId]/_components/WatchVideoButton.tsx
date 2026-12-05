"use client";

import { Play } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
        {/* Portrait phone clips and landscape ones both fit: the height cap keeps tall videos on screen. */}
        <video
          src={src}
          controls
          autoPlay
          playsInline
          className="bg-muted max-h-[75vh] w-full rounded-xl object-contain"
          data-testid="video-player"
        />
      </DialogContent>
    </Dialog>
  );
}
