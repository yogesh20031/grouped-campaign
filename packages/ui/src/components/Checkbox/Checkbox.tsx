import type { WithTestId } from "../../lib/utils";
import type { VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "../../lib/utils";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { CheckIcon } from "lucide-react";

import { checkboxVariants } from "./checkboxVariants";

export type CheckboxProps = WithTestId<
  React.ComponentProps<typeof CheckboxPrimitive.Root> &
    VariantProps<typeof checkboxVariants>
>;

function Checkbox({
  className,
  variant,
  dataTestId,
  dataEcho,
  ...props
}: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="checkbox"
      className={cn(checkboxVariants({ variant }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-none"
      >
        <CheckIcon className="size-3.5" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox, checkboxVariants };
