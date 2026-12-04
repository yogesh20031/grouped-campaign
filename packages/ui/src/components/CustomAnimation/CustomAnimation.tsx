import type { HTMLMotionProps, Variants } from "motion/react";
import * as React from "react";
import { cn } from "../../lib/utils";
import { motion } from "motion/react";

import type { AnimationDirection } from "./customAnimationVariants";
import { getAnimationVariants } from "./customAnimationVariants";

export interface AnimationProps extends Omit<
  HTMLMotionProps<"div">,
  "variants" | "initial" | "animate"
> {
  children?: React.ReactNode;
  direction?: AnimationDirection;
  variant?: "fade-in" | "fade-out" | "custom";
  custom?: number;
  variants?: Variants;
  className?: string;
  dataTestId?: string;
  dataEcho?: string;
  initial?: "hidden" | HTMLMotionProps<"div">["initial"];
  animate?: "visible" | HTMLMotionProps<"div">["animate"];
}

function VeelCustomAnimation({
  children,
  direction = "from-bottom",
  variant,
  custom = 0,
  variants: customVariants,
  className,
  dataTestId,
  dataEcho,
  initial = "hidden",
  animate = "visible",
  ...props
}: AnimationProps) {
  const variants = customVariants || getAnimationVariants(variant, direction);

  return (
    <motion.div
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="animation"
      custom={custom}
      variants={variants}
      initial={initial}
      animate={animate}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export { VeelCustomAnimation };
