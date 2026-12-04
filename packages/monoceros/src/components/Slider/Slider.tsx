"use client";

import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import { cn } from "../../lib/utils";
import * as SliderPrimitive from "@radix-ui/react-slider";

type SliderProps = WithTestId<
  React.ComponentProps<typeof SliderPrimitive.Root> & {
    showValue?: boolean;
    variant?: "default" | "no-thumb";
    /** Secondary fill shown behind the primary range, e.g. video buffered progress. */
    secondaryValue?: number;
  }
>;

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  showValue = false,
  variant = "default",
  secondaryValue,
  dataTestId,
  dataEcho,
  ...props
}: SliderProps) {
  const thumbCount = value?.length ?? defaultValue?.length ?? 1;
  const isRange = thumbCount > 1;
  const displayValue = value ?? defaultValue ?? [min];
  const isNoThumb = variant === "no-thumb";

  return (
    <div className="flex flex-col items-center gap-2">
      {showValue && !isRange && (
        <div className="text-sm font-medium">{displayValue[0]}</div>
      )}

      <div className="relative w-full">
        <SliderPrimitive.Root
          data-testid={dataTestId}
          data-echo={dataEcho}
          data-slot="slider"
          defaultValue={defaultValue}
          value={value}
          min={min}
          max={max}
          onValueChange={props.onValueChange}
          className={cn(
            "relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
            isNoThumb && "pointer-events-none",
            className,
          )}
          {...props}
        >
          <SliderPrimitive.Track
            data-slot="slider-track"
            className={cn(
              "bg-primary/20 relative grow overflow-hidden rounded-full data-[orientation=horizontal]:h-1 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-1.5",
            )}
          >
            {secondaryValue != null && (
              <div
                data-slot="slider-secondary-range"
                className="bg-primary/40 absolute h-full w-[var(--secondary-fill)] data-[orientation=vertical]:h-[var(--secondary-fill)] data-[orientation=vertical]:w-full"
                style={
                  {
                    "--secondary-fill": `${((Math.min(Math.max(secondaryValue, min), max) - min) / (max - min)) * 100}%`,
                  } as React.CSSProperties
                }
              />
            )}
            <SliderPrimitive.Range
              data-slot="slider-range"
              className={cn(
                "bg-primary absolute data-[orientation=horizontal]:h-full data-[orientation=vertical]:w-full",
              )}
            />
          </SliderPrimitive.Track>
          {!isNoThumb &&
            Array.from({ length: thumbCount }, (_, index) => (
              <SliderPrimitive.Thumb
                key={index}
                data-slot="slider-thumb"
                className="border-primary hover:ring-primary/20 active:ring-primary/50 block size-4 shrink-0 rounded-full border bg-white shadow-sm transition-all duration-200 hover:scale-110 hover:ring-4 focus:outline-none active:scale-110 active:ring-4 active:outline-none data-disabled:pointer-events-none data-disabled:hover:scale-100 data-disabled:hover:ring-0 data-disabled:focus:ring-0 data-disabled:active:scale-100 data-disabled:active:ring-0"
              />
            ))}
        </SliderPrimitive.Root>

        {showValue && isRange && (
          <div className="mt-2 flex w-full items-start justify-between">
            <div className="text-sm font-medium">{displayValue[0]}</div>
            <div className="text-sm font-medium">
              {displayValue[displayValue.length - 1]}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export { Slider };
