"use client";

import type { ReactNode } from "react";

import { cn } from "@gc/ui";

type PhoneFrameProps = {
  children: ReactNode;
  dataTestId: string;
  className?: string;
  screenClassName?: string;
  footer?: ReactNode;
};

// A phone outline with a notch; the content scrolls inside the screen and `footer` stays pinned below it.
export function PhoneFrame({
  children,
  dataTestId,
  className,
  screenClassName,
  footer,
}: PhoneFrameProps) {
  return (
    <div
      data-testid={dataTestId}
      className={cn(
        // The bezel is a fixed near-black rather than a theme colour, so it stays a phone in dark screens too.
        "bg-background mx-auto flex h-160 w-80 flex-col overflow-hidden rounded-[2.75rem] border-10 border-neutral-900 shadow-xl",
        className,
      )}
    >
      <div
        data-slot="notch"
        className="mx-auto mb-4 h-5 w-24 shrink-0 rounded-b-2xl bg-neutral-900"
      />
      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8",
          screenClassName,
        )}
      >
        {children}
      </div>
      {footer}
    </div>
  );
}
