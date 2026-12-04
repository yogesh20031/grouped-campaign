import type { WithTestId } from "../../lib/utils";
import { cn } from "../../lib/utils";
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";

function Collapsible(
  props: React.ComponentProps<typeof CollapsiblePrimitive.Root>,
) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

function CollapsibleTrigger({
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<
  React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>
>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="collapsible-trigger"
      {...props}
    />
  );
}

function CollapsibleContent({
  dataTestId,
  dataEcho,
  className,
  ...props
}: WithTestId<
  React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>
>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="collapsible-content"
      className={cn(
        "data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden transition-all",
        className,
      )}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
