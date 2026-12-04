import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import { cn } from "../../lib/utils";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";

const RadioGroupNameContext = React.createContext<string | undefined>(
  undefined,
);

function RadioGroup({
  className,
  name,
  children,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof RadioGroupPrimitive.Root>>) {
  return (
    <RadioGroupPrimitive.Root
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="radio-group"
      className={cn("grid w-full gap-2", className)}
      name={name}
      {...props}
    >
      <RadioGroupNameContext.Provider value={name}>
        {children}
      </RadioGroupNameContext.Provider>
    </RadioGroupPrimitive.Root>
  );
}

function RadioGroupItem({
  className,
  dataTestId,
  dataEcho,
  variant = "ring",
  ...props
}: WithTestId<
  React.ComponentProps<typeof RadioGroupPrimitive.Item> & {
    name?: string;
    variant?: "default" | "ring";
  }
>) {
  const contextName = React.useContext(RadioGroupNameContext);
  const name = props.name ?? contextName;
  const isRing = variant === "ring";

  const internalRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      if (node && name) {
        node.setAttribute("name", name);
      }
    },
    [name],
  );

  return (
    <RadioGroupPrimitive.Item
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="radio-group-item"
      className={cn(
        "group/radio-group-item peer focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 relative flex aspect-square shrink-0 rounded-full outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:ring-3 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:ring-3",
        isRing
          ? "border-border bg-background aria-checked:border-primary focus-visible:border-ring size-4 border shadow-sm"
          : "border-input focus-visible:border-ring aria-invalid:border-destructive aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 aria-checked:border-primary aria-checked:bg-primary aria-checked:text-primary-foreground dark:aria-checked:bg-primary size-4 border",
        className,
      )}
      {...props}
      ref={(node) => {
        internalRef(node);
        if (props.ref) {
          if (typeof props.ref === "function") {
            props.ref(node);
          } else {
            (
              props.ref as React.MutableRefObject<HTMLButtonElement | null>
            ).current = node;
          }
        }
      }}
    >
      <RadioGroupPrimitive.Indicator
        data-slot="radio-group-indicator"
        className={cn("flex size-4 items-center justify-center")}
      >
        <span className="bg-primary absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full" />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  );
}

export { RadioGroup, RadioGroupItem };
