import { cva } from "class-variance-authority";

export const badgeVariants = cva(
  "focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] [&>svg]:pointer-events-none [&>svg]:size-3",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground [a&]:hover:bg-primary/90 border-transparent",
        solid:
          "bg-primary text-primary-foreground [a&]:hover:bg-primary/90 border-transparent",
        available:
          "border-emerald-200/70 bg-emerald-50 text-emerald-700 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 [a&]:hover:bg-emerald-50/90",
        busy: "border-red-200/70 bg-red-50 text-red-700 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-300 [a&]:hover:bg-red-50/90",
        secondary:
          "bg-secondary border-border text-primary dark:text-text-primary [a&]:hover:bg-secondary/90 border shadow-xs",
        destructive:
          "bg-destructive! [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60 border-transparent text-white",
        gradient:
          "from-primary/10 to-primary/25 text-primary text-foreground rounded-2xl border-none bg-linear-to-r px-3 py-1 text-xs leading-4 font-normal",

        inactive:
          "text-text-secondary bg-secondary border-border [a&]:hover:bg-secondary/90 border",
        outline:
          "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        warning:
          "text-primary-foreground bg-warning-400 dark:bg-warning-400/80 [a&]:hover:bg-warning-400/90",

        /**
         * Soft status pills, for a column of badges where a saturated fill on
         * every row would shout. `available` and `busy` already are this shape
         * for green and red; these add amber and brand.
         *
         * The recipe: a tinted surface, and the 700 text step on light / 300 on
         * dark, which is what clears WCAG AA. `warning` and `destructive` above
         * stay solid because merope and maia depend on that.
         */
        warningSoft:
          "border-warning-200/70 bg-warning-50 text-warning-700 dark:border-warning-800/60 dark:bg-warning-950/40 dark:text-warning-300 [a&]:hover:bg-warning-50/90",
        destructiveSoft:
          "border-destructive-200/70 bg-destructive-50 text-destructive-700 dark:border-destructive-800/60 dark:bg-destructive-950/40 dark:text-destructive-300 [a&]:hover:bg-destructive-50/90",
        // No tint of the brand purple exists as a token: `--primary-*` is a
        // greyscale ramp. Alpha over `--primary` gets the surface, and #A79BFF
        // is the accent-on-dark the source design uses, at 6.1:1 there.
        primarySoft:
          "border-primary/20 bg-primary/10 text-primary dark:border-primary/30 dark:bg-primary/15 [a&]:hover:bg-primary/15 dark:text-[#A79BFF]",
        flat: "text-foreground/90 shrink-0 gap-2.5 rounded-xl bg-white px-4 py-2 text-base leading-6 font-normal whitespace-nowrap shadow-xs dark:bg-white/10",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
