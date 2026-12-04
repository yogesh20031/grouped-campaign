import type { ReactNode } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  cn,
} from "@gc/ui";
import { AnimatePresence, easeInOut, motion, Variants } from "motion/react";

const cardVariants: Variants = {
  initial: { opacity: 0, y: 30, scale: 0.95 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.5, ease: easeInOut },
  },
  exit: {
    opacity: 0,
    y: -30,
    scale: 0.95,
    transition: { duration: 0.4, ease: easeInOut },
  },
};

interface OnboardingFormLayoutProps {
  children: ReactNode;
  footerContent?: ReactNode;
  className?: string;
}

export const OnboardingFormLayout = ({
  children,
  footerContent,
  className,
}: OnboardingFormLayoutProps) => {
  return (
    <div
      className={cn(
        "mt-10 flex h-full flex-col sm:max-w-full sm:px-4 md:px-8 lg:mx-auto lg:max-w-7xl",
        "flex w-full flex-1 items-center justify-center",
        className,
      )}
    >
      <div className="w-full">
        <div className="bg-card relative z-50 flex h-full w-full flex-1 flex-col gap-6 rounded-2xl lg:flex-row">
          <div className="flex flex-1 items-center justify-center transition-all duration-300 ease-in-out">
            <AnimatePresence mode="wait">
              <motion.div
                variants={cardVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="h-full w-full"
              >
                <Card className="gap-0! overflow-visible! shadow-none">
                  <CardContent className="space-y-3 px-4 sm:px-6">
                    {children}
                  </CardContent>

                  {footerContent && (
                    <CardFooter className="mt-6 flex w-full shrink-0 flex-col gap-2 sm:flex-row sm:justify-end">
                      {footerContent}
                    </CardFooter>
                  )}
                </Card>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
