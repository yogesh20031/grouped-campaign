import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import { cn } from "../../lib/utils";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDownIcon } from "lucide-react";

/**
 * `panel` is `card` with a header built for rich, data-dense summary rows:
 * the chevron leads instead of trails, the trigger doesn't underline on hover,
 * and the header grows so a sibling action (a button — which may not nest
 * inside the trigger) can sit beside it.
 */
type AccordionVariant = "default" | "card" | "panel" | "card-elevated";

const isCardLike = (v: AccordionVariant) =>
  v === "card" || v === "panel" || v === "card-elevated";

type AccordionProps = React.ComponentProps<typeof AccordionPrimitive.Root> & {
  variant?: AccordionVariant;
};

const AccordionVariantContext =
  React.createContext<AccordionVariant>("default");

function useAccordionVariant() {
  return React.useContext(AccordionVariantContext);
}

function Accordion({
  className,
  variant = "default",
  ...props
}: AccordionProps) {
  return (
    <AccordionVariantContext.Provider value={variant}>
      <AccordionPrimitive.Root
        data-slot="accordion"
        data-variant={variant}
        className={cn(className, isCardLike(variant) && "grid gap-3")}
        {...props}
      />
    </AccordionVariantContext.Provider>
  );
}

function AccordionItem({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof AccordionPrimitive.Item>>) {
  const variant = useAccordionVariant();

  return (
    <AccordionPrimitive.Item
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="accordion-item"
      data-variant={variant}
      className={cn(
        !isCardLike(variant) && "border-b last:border-b-0",
        // Card-like items draw their own full border instead of the divider.
        isCardLike(variant) &&
          "bg-card border-border overflow-hidden rounded-2xl border",
        variant === "panel" && "shadow-sm",
        variant === "card-elevated" && "shadow-sm",
        className,
      )}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof AccordionPrimitive.Trigger>>) {
  const variant = useAccordionVariant();
  const isPanel = variant === "panel";

  const chevron = (
    <ChevronDownIcon
      className={cn(
        "text-muted-foreground pointer-events-none size-4 shrink-0 transition-transform duration-200",
        !isPanel && "translate-y-0.5",
      )}
    />
  );

  return (
    <AccordionPrimitive.Header
      className={cn("flex", isPanel && "min-w-0 flex-1")}
    >
      <AccordionPrimitive.Trigger
        data-testid={dataTestId}
        data-slot="accordion-trigger"
        data-echo={dataEcho}
        className={cn(
          "focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180",
          isPanel && "min-w-0 items-center gap-3 hover:no-underline",
          className,
        )}
        {...props}
      >
        {isPanel ? chevron : null}
        {children}
        {isPanel ? null : chevron}
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
