import type { WithTestId } from "../../lib/utils";
import type { VariantProps } from "class-variance-authority";
import * as React from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { Textarea } from "../TextArea";
import { cn } from "../../lib/utils";
import { cva } from "class-variance-authority";

import { inputGroupVariants } from "./inputGroupVariants";

type InputGroupProps = VariantProps<typeof inputGroupVariants> &
  WithTestId<React.ComponentProps<"div">>;

function InputGroup({
  className,
  dataTestId,
  dataEcho,
  variant = "solid",
  ...props
}: InputGroupProps) {
  return (
    <div
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="input-group"
      data-variant={variant}
      role="group"
      className={cn(inputGroupVariants({ variant }), className)}
      {...props}
    />
  );
}

const inputGroupAddonVariants = cva(
  "text-muted-foreground flex h-auto cursor-text items-center justify-center gap-2 py-2 text-sm font-medium select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first pl-3 has-[>button]:ml-[-0.45rem] has-[>kbd]:ml-[-0.35rem]",
        "inline-end":
          "order-last pr-3 has-[>button]:mr-[-0.45rem] has-[>kbd]:mr-[-0.35rem]",
        "block-start":
          "order-first w-full justify-start px-3 pt-3 group-has-[>input]/input-group:pt-2.5 [.border-b]:pb-3",
        "block-end":
          "order-last w-full justify-start px-3 pb-3 group-has-[>input]/input-group:pb-2.5 [.border-t]:pt-3",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

function InputGroupAddon({
  className,
  align = "inline-start",
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<
  React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>
>) {
  return (
    <div
      data-testid={dataTestId}
      data-echo={dataEcho}
      role="group"
      data-slot="input-group-addon"
      data-align={align}
      className={cn(
        inputGroupAddonVariants({ align }),

        className,
      )}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) {
          return;
        }
        e.currentTarget.parentElement?.querySelector("input")?.focus();
      }}
      {...props}
    />
  );
}

const inputGroupButtonVariants = cva(
  "dark:bg-input/30 dark:text-text-primary m-1 flex items-center gap-2 text-sm shadow-none",
  {
    variants: {
      size: {
        xs: "h-4 gap-1 rounded-[calc(var(--radius)-5px)] px-2 has-[>svg]:px-2 [&>svg:not([class*='size-'])]:size-3.5",
        sm: "h-7 gap-1.5 rounded-md px-2.5 has-[>svg]:px-2.5",
        "icon-xs":
          "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
        "icon-sm": "size-8 p-0 has-[>svg]:p-0",
      },
    },
    defaultVariants: {
      size: "xs",
    },
  },
);

function InputGroupButton({
  className,
  type = "button",
  variant = "secondary",
  size = "xs",
  ...props
}: Omit<React.ComponentProps<typeof Button>, "size"> &
  VariantProps<typeof inputGroupButtonVariants>) {
  return (
    <div className="rounded-r-2xl" data-slot="input-group-button">
      <Button
        type={type}
        data-size={size}
        variant={variant}
        className={cn(inputGroupButtonVariants({ size }), className)}
        {...props}
      />
    </div>
  );
}

function InputGroupText({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<"span">>) {
  return (
    <span
      data-testid={dataTestId}
      data-echo={dataEcho}
      className={cn(
        "text-muted-foreground flex items-center gap-2 text-sm [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupInput({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<"input">>) {
  return (
    <Input
      dataTestId={dataTestId}
      dataEcho={dataEcho}
      data-slot="input-group-control"
      className={cn(
        "flex-1 rounded-none border-0 border-none bg-transparent shadow-none hover:shadow-none hover:ring-0 focus-visible:shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupTextarea({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<"textarea">>) {
  return (
    <Textarea
      dataTestId={dataTestId}
      dataEcho={dataEcho}
      data-slot="input-group-control"
      className={cn(
        "flex-1 resize-none rounded-none border-0 bg-transparent py-3 shadow-none hover:ring-0 focus-visible:ring-0 dark:bg-transparent",
        className,
      )}
      {...props}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupText,
  InputGroupInput,
  InputGroupTextarea,
};
