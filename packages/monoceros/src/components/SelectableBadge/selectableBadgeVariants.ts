import { cva } from "class-variance-authority";

export const selectableBadgePrimaryGradientClassName =
  "!bg-[linear-gradient(90deg,rgba(178,148,255,0.30)_34.15%,rgba(238,233,255,0.30)_132.55%)] !bg-clip-padding !bg-blend-normal dark:![background-blend-mode:color-dodge,_normal,_color-dodge,_lighten] dark:![background:linear-gradient(0deg,_rgba(0,_0,_0,_0.8),_rgba(0,_0,_0,_0.8)),_radial-gradient(29.24%_60.71%_at_27.01%_52.9%,_#453B53_0%,_rgba(2,_2,_2,_0)_0%),_radial-gradient(18.81%_47.01%_at_17.01%_76.77%,_#180082_0%,_rgba(0,_0,_0,_0)_100%),_radial-gradient(52.84%_70.69%_at_40.15%_78.06%,_#390036_0%,_rgba(0,_0,_0,_0)_100%)]";

export const selectableBadgeVariants = cva(
  "group relative flex w-full items-center gap-2 rounded-full px-3 py-3 text-xs font-normal transition-all duration-200",
  {
    variants: {
      variant: {
        default: "bg-background/10! cursor-pointer shadow-md dark:bg-white/5!",
        primary: `dark:bg-card/50 cursor-pointer border-none shadow-md ${selectableBadgePrimaryGradientClassName}`,
        disabled:
          "text-foreground/50 bg-background/30! cursor-not-allowed border-transparent opacity-50 shadow-sm hover:shadow-none dark:bg-black/5! dark:text-white/50",
        flat: "bg-foreground/5! dark:bg-foreground/20! cursor-pointer rounded-xl! border-none py-2.5! shadow-none",
        flatSelected:
          "cursor-pointer rounded-xl! border-none bg-white! py-2.5! shadow-sm dark:bg-white/10!",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const selectableBadgeTextVariants = cva("", {
  variants: {
    variant: {
      default:
        "text-foreground group-hover:text-foreground dark:text-white/80 dark:group-hover:text-white",
      primary: "text-foreground dark:text-white",
      disabled: "text-foreground/30 dark:text-white/30",
      flat: "text-foreground/90 group-hover:text-foreground",
      flatSelected: "text-primary dark:text-[#A79BFF]",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});
