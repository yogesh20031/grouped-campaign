import type { MotionValue } from "motion/react";
import type { ReactNode } from "react";
import { useRef } from "react";
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperTrigger,
} from "@/merope/onboarding/components/stepper";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  useMediaQuery,
} from "@gc/ui";
import { cn } from "@gc/ui";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";

import type { StepDefinition } from "../flows/types";

const iconClassName =
  "size-4 transition-all group-data-[state=active]/step:text-white duration-300 ease-in-out text-foreground group-hover:text-white";

const SCALE = 1.3;
const DISTANCE = 130;
const NUDGE = 20;
const SPRING = {
  mass: 0.1,
  stiffness: 170,
  damping: 12,
};

interface OnboardingStepperSidebarProps {
  steps: StepDefinition[];
  value: number;
  onStepClick: (index: number) => void;
  savingSteps?: Record<number, boolean>;
  stepWarnings?: Record<number, boolean>;
}

export const OnboardingStepperSidebar = ({
  steps,
  value,
  onStepClick,
  savingSteps,
  stepWarnings: stepWarningsOverride,
}: OnboardingStepperSidebarProps) => {
  const mouseTop = useMotionValue(-Infinity);
  const stepWarnings = stepWarningsOverride ?? {};

  const isMobileOrTablet = useMediaQuery("(max-width: 1023px)", {
    defaultValue: false,
    initializeWithValue: true,
  });

  return (
    <motion.div
      onMouseMove={
        isMobileOrTablet
          ? undefined
          : (e: React.MouseEvent<HTMLDivElement>) => {
              const { top } = e.currentTarget.getBoundingClientRect();
              mouseTop.set(e.clientY - top);
            }
      }
      onMouseLeave={
        isMobileOrTablet ? undefined : () => mouseTop.set(-Infinity)
      }
      className={cn("relative flex flex-col items-center gap-4 py-2 sm:gap-6", {
        "flex-row gap-2 px-2": isMobileOrTablet,
      })}
    >
      <Stepper
        value={value}
        className={cn("gap-4", { "gap-2": isMobileOrTablet })}
        orientation={isMobileOrTablet ? "horizontal" : "vertical"}
        stepWarnings={stepWarnings}
      >
        {steps.map((step, idx) => (
          <StepperItem
            key={step.id}
            step={idx + 1}
            className=""
            loading={savingSteps?.[idx + 1] ?? false}
          >
            <StepperTrigger
              className="flex items-center"
              onClick={() => onStepClick(idx)}
            >
              <Tooltip>
                <TooltipTrigger>
                  <AnimatedStepperIndicator
                    mouseTop={mouseTop}
                    enableAnimation={!isMobileOrTablet}
                  >
                    <StepperIndicator
                      className={cn(
                        "bg-secondary group-hover:bg-primary flex size-10 shrink-0 origin-center items-center justify-center rounded-full transition-all duration-300 ease-in-out sm:size-12",
                        isMobileOrTablet && "size-9",
                      )}
                    >
                      {step.icon && <step.icon className={iconClassName} />}
                    </StepperIndicator>
                  </AnimatedStepperIndicator>
                </TooltipTrigger>
                <TooltipContent
                  sideOffset={10}
                  side={isMobileOrTablet ? "top" : "right"}
                >
                  {step.label}
                </TooltipContent>
              </Tooltip>
            </StepperTrigger>
          </StepperItem>
        ))}
      </Stepper>
    </motion.div>
  );
};

interface AnimatedStepperIndicatorProps {
  mouseTop: MotionValue<number>;
  children: ReactNode;
  enableAnimation?: boolean;
}

const AnimatedStepperIndicator = ({
  mouseTop,
  children,
  enableAnimation = true,
}: AnimatedStepperIndicatorProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const distance = useTransform(() => {
    if (!enableAnimation) return -Infinity;
    const bounds = ref.current
      ? { y: ref.current.offsetTop, height: ref.current.offsetHeight }
      : { y: 0, height: 0 };
    return mouseTop.get() - bounds.y - bounds.height / 2;
  });

  const scale = useTransform(
    distance,
    [-DISTANCE, 0, DISTANCE],
    enableAnimation ? [1, SCALE, 1] : [1, 1, 1],
  );
  const y = useTransform(() => {
    if (!enableAnimation) return 0;
    const d = distance.get();
    if (d === -Infinity) return 0;
    if (d < -DISTANCE || d > DISTANCE) return Math.sign(d) * -1 * NUDGE;
    return (-d / DISTANCE) * NUDGE * scale.get();
  });

  const scaleSpring = useSpring(scale, SPRING);
  const ySpring = useSpring(y, SPRING);

  return (
    <motion.div
      ref={ref}
      style={
        enableAnimation
          ? { y: ySpring, scale: scaleSpring }
          : { y: 0, scale: 1 }
      }
      className="origin-center"
    >
      {children}
    </motion.div>
  );
};
