"use client";

import React, { useEffect, useRef } from "react";
import { ScrollArea } from "../..";
import { cn } from "../../../index";

interface ScrollPickerProps {
  items: string[];
  value: string;
  onValueChange: (v: string) => void;
  label: string;
  variant: "popover" | "inline" | "analog" | "scifi";
  dataTestId?: string;
  isItemDisabled?: (item: string) => boolean;
  className?: string;
}

const ScrollPicker: React.FC<ScrollPickerProps> = ({
  items,
  value,
  onValueChange,
  label,
  variant,
  dataTestId,
  isItemDisabled,
  className,
}) => {
  const selectedRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const hasScrolledRef = useRef(false);
  useEffect(() => {
    if (variant === "popover") {
      if (selectedRef.current && !hasScrolledRef.current) {
        selectedRef.current.scrollIntoView({
          behavior: "instant",
          block: "start",
        });
        hasScrolledRef.current = true;
      }
    } else {
      if (
        selectedRef.current &&
        scrollAreaRef.current &&
        !hasScrolledRef.current
      ) {
        const viewport = scrollAreaRef.current.querySelector(
          '[data-slot="scroll-area-viewport"]',
        ) as HTMLElement;
        if (viewport) {
          const selectedTop = selectedRef.current.offsetTop;
          viewport.scrollTop = selectedTop;
        }
        hasScrolledRef.current = true;
      }
    }
  }, []);

  return (
    <div data-testid={dataTestId} className={className}>
      <div className={cn("relative h-[15rem]", className)}>
        <div className="bg-primary-50/30 pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 rounded-md" />
        <div className="flex items-center justify-center">
          {variant === "popover" ? (
            <span className="text-sm">{label}</span>
          ) : (
            <span className="text-muted-foreground text-[0.8rem] font-normal select-none">
              {label}
            </span>
          )}
        </div>
        <ScrollArea
          ref={scrollAreaRef}
          className="mt-3 h-full scrollbar-none overflow-y-scroll"
          onWheel={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center gap-1 py-1">
            {items.map((item, idx) => {
              const isSelected = item === value;
              const isDisabled = isItemDisabled?.(item) ?? false;
              return (
                <div
                  key={`${item}-${idx}`}
                  ref={isSelected ? selectedRef : null}
                  onClick={() => !isDisabled && onValueChange(item)}
                  data-testid={`${dataTestId}-${label.toLowerCase()}-item-${item}`}
                  className={cn(
                    "flex h-8 w-8 cursor-pointer items-center justify-center text-sm leading-none font-normal transition-all",
                    isSelected
                      ? "text-primary-900 bg-secondary scale-100 transform rounded-md font-semibold shadow-sm dark:text-white"
                      : "text-muted-foreground hover:text-primary-900 hover:bg-secondary hover:rounded-md hover:font-semibold hover:shadow-sm dark:hover:text-white",
                    isDisabled &&
                      "pointer-events-none cursor-not-allowed opacity-20",
                  )}
                >
                  {item}
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export { ScrollPicker };
