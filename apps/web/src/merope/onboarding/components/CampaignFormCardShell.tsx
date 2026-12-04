import { ReactNode } from "react";
import { Card, CardContent, CardFooter, cn } from "@gc/ui";
import { AnimatePresence, easeInOut, motion, Variants } from "motion/react";

export interface CampaignFormCardShellProps {
  children: ReactNode;
  footerContent?: ReactNode;
  footerClassName?: string;
  aside?: ReactNode;
  className?: string;
}

const cardVariants: Variants = {
  initial: { opacity: 0, y: 30, scale: 0.95 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: easeInOut,
    },
  },
  exit: {
    opacity: 0,
    y: -30,
    scale: 0.95,
    transition: {
      duration: 0.4,
      ease: easeInOut,
    },
  },
};

export const CampaignFormCardShell = ({
  children,
  footerContent,
  footerClassName,
  aside,
  className,
}: CampaignFormCardShellProps) => (
  <div
    className={cn(
      "mt-10 flex h-full flex-col sm:max-w-full sm:px-4 md:px-8 lg:mx-auto lg:max-w-7xl",
      "w-full",
      className,
    )}
  >
    <div className="w-full">
      <div
        className={cn(
          "bg-card relative z-50 flex h-full w-full flex-1 flex-col gap-6 rounded-2xl lg:flex-row",
        )}
      >
        <div
          className={cn(
            "flex flex-1 items-center justify-center transition-all duration-300 ease-in-out",
          )}
        >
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
                  <CardFooter
                    className={cn(
                      "mt-6 flex w-full shrink-0 flex-col gap-2 sm:flex-row sm:justify-end",
                      footerClassName,
                    )}
                  >
                    {footerContent}
                  </CardFooter>
                )}
              </Card>
            </motion.div>
          </AnimatePresence>
        </div>
        {aside}
      </div>
    </div>
  </div>
);
