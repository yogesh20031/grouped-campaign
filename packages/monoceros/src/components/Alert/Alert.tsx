import type { VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "../../lib/utils";
import { cva } from "class-variance-authority";

const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
  {
    variants: {
      variant: {
        default: "bg-card border-border text-card-foreground rounded-lg border",
        info: "bg-card border-border rounded-lg border text-blue-500 dark:text-blue-300 [&>svg]:text-current",
        destructive:
          "text-destructive bg-card border-border *:data-[slot=alert-description]:text-destructive/90 rounded-lg border [&>svg]:text-current",
        success:
          "text-success bg-card border-border *:data-[slot=alert-description]:text-success/90 rounded-lg border [&>svg]:text-current",
        // Soft brand tint with no border, for neutral notes inside dialogs.
        primary:
          "bg-primary/10 text-foreground *:data-[slot=alert-description]:text-foreground/80 [&>svg]:text-primary rounded-xl border-transparent",
        warning:
          "text-warning bg-card border-border *:data-[slot=alert-description]:text-warning/90 rounded-lg border [&>svg]:text-current",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Alert({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight",
        className,
      )}
      {...props}
    />
  );
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-muted-foreground col-start-2 grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

export { Alert, AlertTitle, AlertDescription };
