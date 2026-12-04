import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "focus-visible:ring-ring aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 inline-flex shrink-0 items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-all duration-300 ease-in-out outline-none focus-visible:ring-[2px] active:scale-95 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground rounded-4xl",
        solid: "bg-primary text-primary-foreground rounded-4xl",
        destructive:
          "bg-destructive hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60 rounded-4xl text-white",
        secondary:
          "text-primary dark:text-text-primary bg-secondary border-border hover:text-primary-900 hover:bg-secondary rounded-4xl border transition-all hover:shadow-sm",
        link: "after:bg-primary text-primary hover:text-primary relative !no-underline after:absolute after:bottom-2 after:h-px after:w-2/3 after:origin-bottom-right after:scale-x-0 after:transition-transform after:duration-300 after:ease-in-out hover:after:origin-bottom-left hover:after:scale-x-100",
        outline:
          "border-primary text-primary hover:bg-primary/10 inline-flex w-fit items-center rounded-full border text-sm font-medium transition-colors",
        border:
          "border-foreground border px-1.5 py-2 text-sm font-normal shadow-sm",
        ghost:
          "hover:bg-accent hover:text-accent-foreground dark:hover:bg-accent/50 rounded-2xl",
        "ghost-icon":
          "text-primary hover:bg-accent/5 hover:text-primary dark:hover:bg-accent/20 rounded-full p-1 disabled:text-gray-400",
        loading: "cursor-not-allowed opacity-75",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 px-3 has-[>svg]:px-2.5",
        xs: "h-6 gap-1 px-2 has-[>svg]:px-1.5",
        lg: "h-10 px-6 has-[>svg]:px-4",
        icon: "size-9",
        icons: "size-9 p-1",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);
