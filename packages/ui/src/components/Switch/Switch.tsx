"use client";

import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import { cn } from "../../lib/utils";
import * as SwitchPrimitive from "@radix-ui/react-switch";

function Switch({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SwitchPrimitive.Root>>) {
  return (
    <SwitchPrimitive.Root
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="switch"
      className={cn(
        "peer dark:data-[state=checked]:bg-text-primary data-[state=checked]:bg-primary data-[state=unchecked]:bg-secondary-500 data-[state=unchecked]:hover:bg-secondary-600 focus-visible:border-ring focus-visible:ring-ring data-[state=checked]:hover:bg-primary-900 inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border shadow-xs transition-all outline-none focus-visible:ring-[1px] disabled:opacity-500 dark:border-white/25 dark:data-[state=checked]:hover:bg-white/60 dark:data-[state=unchecked]:bg-black",
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          "bg-background dark:data-[state=unchecked]:bg-secondary dark:data-[state=checked]:bg-primary pointer-events-none block size-4 rounded-full ring-0 transition-transform duration-300 ease-in-out data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };
