import { cva } from "class-variance-authority";

export const inputGroupVariants = cva(
  [
    "group/input-group border-input-border relative flex w-full items-center border transition-[color,box-shadow] outline-none",
    "h-9 min-w-0 has-[>textarea]:h-auto",
    "has-[>[data-align=inline-start]]:[&>input]:pl-2",
    "has-[>[data-align=inline-end]]:[&>input]:pr-2",
    "has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>[data-align=block-start]]:[&>input]:pb-3",
    "has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-end]]:[&>input]:pt-3",
    "has-[[data-slot=input-group-control]:focus-visible]:border-black has-[[data-slot=input-group-control]:focus-visible]:ring-[1.5px] has-[[data-slot=input-group-control]:focus-visible]:ring-black/60 dark:has-[[data-slot=input-group-control]:focus-visible]:border-white dark:has-[[data-slot=input-group-control]:focus-visible]:ring-white/40",
    "focus-visible:border-black focus-visible:ring-[1.5px] focus-visible:ring-black/60 dark:focus-visible:border-white dark:focus-visible:ring-white/40",
    "has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[[data-slot][aria-invalid=true]]:border-destructive dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive aria-invalid:animate-shake",
  ],
  {
    variants: {
      variant: {
        default: "rounded-4xl shadow-xs hover:shadow-sm",
        field: "h-13 rounded-md py-4 shadow-none hover:shadow-none",
        solid:
          "rounded-4xl bg-white shadow-none hover:shadow-none dark:bg-black",
      },
    },
    defaultVariants: {
      variant: "solid",
    },
  },
);
