import { cva } from "class-variance-authority";

export const avatarVariants = cva("rounded-full", {
  variants: {
    variant: {
      default: "",
      circle: "",
      square: "rounded-lg",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});
