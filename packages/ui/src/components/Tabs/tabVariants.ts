import { cva } from "class-variance-authority";

export const tabsVariants = cva("absolute rounded-4xl shadow-sm", {
  variants: {
    variant: {
      default: "bg-primary",
      solid: "bg-primary",
      secondary: "bg-secondary rounded-4xl",
      line: "bg-primary rounded-none shadow-none",
      icon: "bg-primary rounded-full shadow-none",
    },
  },
  defaultVariants: {
    variant: "solid",
  },
});
