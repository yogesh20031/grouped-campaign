import type { WithTestId } from "../../lib/utils";
import type { VariantProps } from "class-variance-authority";
import * as React from "react";
import { cn } from "../../lib/utils";

import { textareaVariants } from "./textareaVariants";

type TextareaProps = VariantProps<typeof textareaVariants> &
  WithTestId<React.ComponentProps<"textarea">>;

function Textarea({
  className,
  dataTestId,
  dataEcho,
  variant = "solid",
  ...props
}: TextareaProps) {
  return (
    <textarea
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="textarea"
      data-variant={variant}
      className={cn(textareaVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Textarea };
