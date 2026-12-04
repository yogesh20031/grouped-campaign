import { cva } from "class-variance-authority";

export const checkboxVariants = cva(
  "peer border-input dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 border transition-all duration-300 ease-in-out outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "data-[state=unchecked]:hover:ring-ring rounded-[4px] shadow-xs data-[state=unchecked]:hover:ring-[1px]",
        circular:
          "rounded-full shadow-none data-[state=unchecked]:hover:ring-0 [&_[data-slot=checkbox-indicator]_svg]:size-2.5",
        /**
         * `default`'s geometry, on a photo. Fill only: same `size-4`, same
         * `rounded-[4px]`, same checked state (the base's `bg-primary` +
         * `text-primary-foreground`), so a checkbox riding a card looks like
         * a checkbox anywhere else in the app.
         *
         * Only the unchecked fill moves. `default` leans on `border-input`
         * over a page background, which disappears against imagery: over a
         * white studio product shot there is nothing to see, and over a dark
         * one it reads as a smudge. A dark frosted fill with a white border
         * holds up on either. `dark:` is restated because the base sets
         * `dark:bg-input/30`, which would otherwise win on specificity in
         * dark mode.
         *
         * The fill is deliberately light (30%, not 40%) and carries a tight
         * drop shadow rather than `shadow-lg`. Over a pale product plate the
         * white border has nothing to separate it from, so the shadow is what
         * gives the box an edge; a heavier fill just reads as a grey blob
         * stamped on the photo.
         */
        onMedia:
          "data-[state=checked]:border-primary rounded-[4px] border-white/80 bg-black/30 shadow-[0_1px_3px_rgba(0,0,0,0.5)] backdrop-blur-md dark:bg-black/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);
