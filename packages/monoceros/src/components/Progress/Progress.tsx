import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";
import * as ProgressPrimitive from "@radix-ui/react-progress";

type ProgressProps = ComponentProps<typeof ProgressPrimitive.Root> & {
  /**
   * `default` animates a shimmer across the indicator, which reads as
   * "work in progress". Use `plain` for settled values — a bar chart, a quota,
   * a completed ratio — where a perpetual animation wrongly implies loading.
   */
  variant?: "default" | "plain";
  /** Tint the indicator, e.g. for a de-emphasised "other"/"unknown" series. */
  indicatorClassName?: string;
};

function Progress({
  className,
  value,
  variant = "default",
  indicatorClassName,
  ...props
}: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      data-variant={variant}
      value={value}
      className={cn(
        "bg-primary/20 relative h-2 w-full overflow-hidden rounded-full",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "bg-primary relative h-full flex-1 overflow-hidden transition-all",
          indicatorClassName,
        )}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      >
        {variant === "default" && (
          <>
            <div
              style={{
                position: "absolute",
                top: 0,
                left: "-50%",
                width: "100%",
                height: "100%",
                background:
                  "linear-gradient(45deg, rgba(255,255,255,0.0) 0%, rgba(255,255,255,0.4) 50%, rgba(255,255,255,0.0) 100%)",
                transform: "skewX(-20deg)",
                animation: "plus-slide 4s linear infinite",
              }}
            />
            <style>
              {`
            @keyframes plus-slide {
              0% { transform: translateX(-100%) skewX(-20deg); }
              100% { transform: translateX(200%) skewX(-20deg); }
            }
          `}
            </style>
          </>
        )}
      </ProgressPrimitive.Indicator>
    </ProgressPrimitive.Root>
  );
}

export { Progress };
export type { ProgressProps };
