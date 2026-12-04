import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";

/**
 * Surface for `toast.custom()` content, matching the built-in toasts.
 * `--width` comes from the Toaster, so custom toasts line up with the rest.
 *
 * @example
 * ```tsx
 * toast.custom(() => (
 *   <ToastCard>
 *     <p className="font-semibold">Payment successful</p>
 *   </ToastCard>
 * ));
 * ```
 */
function ToastCard({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="toast-card"
      className={cn(
        "border-border bg-card text-card-foreground flex w-(--width) gap-3 rounded-md border p-4 text-sm shadow-2xs",
        className,
      )}
      {...props}
    />
  );
}

export { ToastCard };
