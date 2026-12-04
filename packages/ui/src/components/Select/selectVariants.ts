import { cva } from "class-variance-authority";

export const selectTriggerVariants = cva(
  "border-input data-placeholder:text-muted-foreground [&_svg:not([class*='text-'])]:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive flex w-fit items-center justify-between gap-2 rounded-md px-3 py-2 text-sm whitespace-nowrap outline-none focus-visible:ring-[1px] disabled:cursor-not-allowed disabled:opacity-50 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      size: {
        default: "h-9",
        sm: "h-8",
      },
      transparent: {
        true: "bg-transparent",
        false:
          "dark:bg-input/30 dark:hover:bg-input/50 bg-white shadow-xs transition-[color,box-shadow]",
      },
      variant: {
        default: "",
        field: "h-13 w-full border px-3 py-4 shadow-none",
      },
    },
    defaultVariants: {
      size: "default",
      transparent: false,
      variant: "default",
    },
  },
);
