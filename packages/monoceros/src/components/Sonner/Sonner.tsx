"use client";

import type { ToastClassnames, ToasterProps } from "sonner";
import { cn } from "../../lib/utils";
import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";
import { Toaster as Sonner, toast, useSonner } from "sonner";

import { toneText } from "../StateBadge/tone";

const TOAST_ICONS = {
  success: <CircleCheckIcon className={cn(toneText.success, "size-4")} />,
  info: <InfoIcon className="text-info size-4" />,
  warning: <TriangleAlertIcon className={cn(toneText.warning, "size-4")} />,
  error: <OctagonXIcon className={cn(toneText.destructive, "size-4")} />,
  loading: (
    <Loader2Icon className="text-muted-foreground size-4 animate-spin" />
  ),
};

// Sonner's own light/dark palette lives in `--normal-*` vars and part colors set
// under `[data-sonner-theme]`. We point them at our theme tokens, which already
// switch with the `dark` class, so Sonner's `theme` prop has nothing left to
// change and is left at its default. Its attribute selectors outrank a single
// class, hence the `!`. `--card` rather than `--popover` because our dark
// `--popover` is white.
const TOASTER_CLASS_NAME =
  "toaster group [--border-radius:var(--radius)]! [--normal-bg:var(--card)]! [--normal-border:var(--border)]! [--normal-text:var(--card-foreground)]!";

const TOAST_CLASS_NAMES: ToastClassnames = {
  toast: "shadow-2xs! [&>[data-content]]:flex-1",
  error:
    "border-destructive/50! text-destructive-700! dark:text-destructive-300!",
  warning: "border-warning/50! text-warning-700! dark:text-warning-300!",
  success: "border-success/50! text-success-700! dark:text-success-300!",
  info: "border-info/50! text-info-700! dark:text-info-300!",
  description: "text-text-secondary!",
  actionButton: "bg-primary! text-primary-foreground! rounded-full! px-3!",
  cancelButton: "bg-muted! text-foreground! rounded-full! px-3!",
  closeButton:
    "static! order-last! ml-1! size-6! shrink-0 transform-none! rounded-md! border-0! bg-transparent! text-muted-foreground! hover:bg-muted! hover:text-foreground! [&>svg]:size-4!",
};

/**
 * Short, non-blocking notifications: confirmations, errors, warnings and
 * progress for background work.
 *
 * Mount `<Toaster />` once in the app's root layout, then call `toast()`,
 * `toast.success()`, `toast.error()`, `toast.warning()`, `toast.info()`,
 * `toast.loading()` or `toast.promise()` from anywhere. For layouts with
 * avatars, details or several actions, render a `ToastCard` inside
 * `toast.custom()`.
 *
 * @see {@link https://sonner.emilkowal.ski/} Sonner API Reference
 */
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className={TOASTER_CLASS_NAME}
      icons={TOAST_ICONS}
      toastOptions={{ classNames: TOAST_CLASS_NAMES }}
      position="top-right"
      duration={3000}
      {...props}
    />
  );
};

const useToaster = useSonner;

export { Toaster, toast, useToaster };
