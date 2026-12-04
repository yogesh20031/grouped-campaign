import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import { cn } from "../../lib/utils";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";

import { Spinner } from "../Spinner";
import { buttonVariants } from "./buttonVariants";

function AnimatedCheck({ className }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4", className)}
      initial={false}
    >
      <motion.path
        d="M20 6 9 17l-5-5"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      />
    </motion.svg>
  );
}

function Button({
  className,
  variant,
  dataEcho,
  size,
  asChild = false,
  dataTestId,
  loading = false,
  success = false,
  badge,
  badgeClassName,
  disabled,
  children,
  ...props
}: WithTestId<
  React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
      asChild?: boolean;
      loading?: boolean;
      /**
       * Swaps the button's content for an animated checkmark once `loading`
       * has finished — a lightweight way to confirm an action succeeded
       * without reaching for a toast. Ignored while `loading` is true or
       * `asChild` is set (the caller's own child renders as-is then).
       */
      success?: boolean;
      /**
       * Content rendered in a corner overlay — a notification dot, an unread
       * count pill, etc. The button supplies positioning only; style the
       * content yourself. Falsy values render nothing.
       */
      badge?: React.ReactNode;
      /**
       * Classes for the badge overlay wrapper — override position/offset, e.g.
       * `"-top-2 -right-2"`. Defaults to the top-right corner.
       */
      badgeClassName?: string;
    }
>) {
  const Comp = (asChild ? Slot : "button") as React.ElementType;
  const isDisabled = disabled || loading;
  const showSuccess = success && !loading && !asChild;

  const hasBadge = !!badge;
  const badgeOverlay = hasBadge ? (
    <span
      data-slot="button-badge"
      className={cn(
        "pointer-events-none absolute top-0.5 right-0.5 flex items-center justify-center",
        badgeClassName,
      )}
    >
      {badge}
    </span>
  ) : null;

  return (
    <Comp
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size, className }),
        loading && "cursor-not-allowed opacity-75",
        (hasBadge || showSuccess) && "relative",
      )}
      disabled={isDisabled}
      {...props}
    >
      {asChild ? (
        // Slottable must be a *direct* child of Comp so Slot detects it —
        // wrapping it in anything (a fragment, the ghost-text span below)
        // makes Slot try to clone that wrapper instead of the caller's own
        // element. `showSuccess` is always false while asChild, so this
        // branch never needs the checkmark swap below.
        <Slottable>{children}</Slottable>
      ) : (
        <>
          {loading && <Spinner className="mr-1" />}
          {/* Children stay mounted (just visually hidden) instead of being
              swapped out, so the button keeps sizing itself off its real
              content and doesn't shrink down to the checkmark's width. */}
          <span
            className={cn(
              "inline-flex items-center gap-2",
              showSuccess && "invisible",
            )}
          >
            {children}
          </span>
          {showSuccess && (
            <span className="absolute inset-0 flex items-center justify-center">
              <AnimatedCheck />
            </span>
          )}
        </>
      )}
      {badgeOverlay}
    </Comp>
  );
}

export { Button };
