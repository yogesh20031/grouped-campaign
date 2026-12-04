import { cva } from "class-variance-authority";

/** Selected card background. Shared so other pickers can match SelectCard's primary look. */
export const selectCardPrimaryBackground =
  "!bg-[linear-gradient(90deg,rgba(178,148,255,0.30)_34.15%,rgba(238,233,255,0.30)_132.55%)] !bg-blend-normal !bg-clip-padding dark:bg-card/50 dark:![background:linear-gradient(0deg,_rgba(0,_0,_0,_0.8),_rgba(0,_0,_0,_0.8)),_radial-gradient(29.24%_60.71%_at_27.01%_52.9%,_#453B53_0%,_rgba(2,_2,_2,_0)_0%),_radial-gradient(18.81%_47.01%_at_17.01%_76.77%,_#180082_0%,_rgba(0,_0,_0,_0)_100%),_radial-gradient(52.84%_70.69%_at_40.15%_78.06%,_#390036_0%,_rgba(0,_0,_0,_0)_100%)] dark:![background-blend-mode:color-dodge,_normal,_color-dodge,_lighten]";

export const selectCardVariants = cva(
  "group hover:none relative flex w-full items-center gap-2 border border-transparent px-3 py-4 text-xs font-normal transition-all duration-200",
  {
    variants: {
      variant: {
        default: "bg-card cursor-pointer shadow-sm",
        // Same as default in light mode. In dark mode bg-card matches the
        // page, so a border is needed for the card to read as a card.
        outlined:
          "bg-card dark:border-border cursor-pointer shadow-sm dark:bg-white/2",
        primary: `cursor-pointer shadow-sm ${selectCardPrimaryBackground}`,
        disabled:
          "text-foreground/50 bg-background/30! cursor-not-allowed border-transparent opacity-50 shadow-sm hover:shadow-none dark:bg-black/5! dark:text-white/50",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const selectCardTextVariants = cva("", {
  variants: {
    variant: {
      default:
        "text-foreground group-hover:text-foreground text-sm dark:text-white/50 dark:group-hover:text-white",
      outlined:
        "text-foreground group-hover:text-foreground text-sm dark:text-white/50 dark:group-hover:text-white",
      primary: "text-foreground text-sm dark:text-white",
      disabled: "text-foreground/30 text-sm dark:text-white/30",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

/** Title and description weights. `hierarchy` gives a medium title and a small, light description. */
export const selectCardEmphasisVariants = cva("", {
  variants: {
    emphasis: {
      default: "",
      hierarchy: "",
    },
    part: {
      title: "",
      description: "",
    },
  },
  compoundVariants: [
    { emphasis: "hierarchy", part: "title", className: "font-medium" },
    {
      emphasis: "hierarchy",
      part: "description",
      className: "text-xs font-light",
    },
  ],
  defaultVariants: {
    emphasis: "default",
  },
});
