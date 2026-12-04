import { cva } from "class-variance-authority";

export const inputVariants = cva(
  [
    "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground border-input-border disabled:focus-none h-9 w-full min-w-0 rounded-md border px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-sm hover:shadow-sm focus-visible:border-black focus-visible:ring-[1.5px] focus-visible:ring-black/60 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 md:text-sm dark:focus-visible:border-white dark:focus-visible:ring-white/40",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive aria-invalid:animate-shake",
  ],
  {
    variants: {
      variant: {
        default: "",
        field: "h-13 py-4 shadow-none hover:shadow-none",
        solid:
          "rounded-4xl bg-white shadow-none hover:shadow-none dark:bg-black",
      },
    },
    defaultVariants: {
      variant: "solid",
    },
  },
);
