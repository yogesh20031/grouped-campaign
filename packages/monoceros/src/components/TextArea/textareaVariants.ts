import { cva } from "class-variance-authority";

export const textareaVariants = cva(
  [
    "placeholder:text-muted-foreground/60 selection:bg-primary selection:text-primary-foreground border-input-border disabled:focus-none flex field-sizing-content min-h-16 w-full min-w-0 border px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none placeholder:text-xs hover:shadow-sm focus-visible:border-black focus-visible:ring-[1.5px] focus-visible:ring-black/60 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-60 md:text-sm dark:focus-visible:border-white dark:focus-visible:ring-white/40",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive aria-invalid:animate-shake",
  ],
  {
    variants: {
      variant: {
        default: "",
        field: "rounded-md py-4 shadow-none hover:shadow-none",
        solid:
          "rounded-xl bg-white shadow-none hover:shadow-none dark:bg-black",
      },
    },
    defaultVariants: {
      variant: "solid",
    },
  },
);
