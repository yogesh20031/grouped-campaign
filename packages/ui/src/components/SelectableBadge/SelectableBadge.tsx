import * as React from "react";
import { cn } from "../../lib/utils";
import { type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";

import {
  selectableBadgeTextVariants,
  selectableBadgeVariants,
} from "./selectableBadgeVariants";

export interface SelectableBadgeProps {
  renderPrefix?: (args: { disabled: boolean }) => React.ReactNode;
  variant?: VariantProps<typeof selectableBadgeVariants>["variant"];
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}

export const SelectableBadge = React.forwardRef<
  HTMLButtonElement,
  SelectableBadgeProps
>(
  (
    {
      renderPrefix,
      variant = "default",
      disabled = false,
      onClick,
      className,
      children,
    },
    ref,
  ) => {
    const prefixContent = renderPrefix?.({ disabled });
    const resolvedVariant = disabled ? "disabled" : variant;

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
      >
        <motion.button
          ref={ref}
          type="button"
          onClick={() => {
            if (disabled) return;
            onClick?.();
          }}
          whileHover={!disabled ? { scale: 1.02 } : {}}
          whileTap={!disabled ? { scale: 0.98 } : {}}
          disabled={disabled}
          className={selectableBadgeVariants({
            variant: resolvedVariant,
            className: cn("border-border border", className),
          })}
        >
          {prefixContent && (
            <span className="flex h-5 w-auto shrink-0 items-center justify-center">
              {prefixContent}
            </span>
          )}
          <span
            className={selectableBadgeTextVariants({
              variant: resolvedVariant,
            })}
          >
            {children}
          </span>
        </motion.button>
      </motion.div>
    );
  },
);

SelectableBadge.displayName = "SelectableBadge";
