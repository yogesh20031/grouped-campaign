import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import { cn } from "../../lib/utils";
import { type VariantProps } from "class-variance-authority";

import { inputVariants } from "./inputVariants";

type InputProps = VariantProps<typeof inputVariants> &
  WithTestId<React.ComponentProps<"input">>;

function Input({
  className,
  dataEcho,
  type = "text",
  dataTestId,
  variant = "solid",
  ...props
}: InputProps) {
  return (
    <input
      type={type}
      onWheel={(e) => e.currentTarget.blur()}
      data-slot="input"
      data-variant={variant}
      data-testid={dataTestId}
      data-echo={dataEcho}
      className={cn(inputVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Input };
