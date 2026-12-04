import * as React from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltips";

/**
 * Hover/focus explanation for any element. Wrap the element itself. A
 * disabled `<button>` swallows pointer events, so wrap those in a `<span>` or
 * the tooltip that explains *why* it's disabled never fires.
 *
 * `TooltipContent` is a flat `bg-background` slab; over a card surface it
 * needs an edge and a shadow to read as floating, hence the extra className
 * here rather than changing `TooltipContent` itself.
 */
function Hint({
  label,
  side = "top",
  children,
}: {
  label: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  children: React.ReactNode;
}) {
  return (
    <Tooltip delayDuration={200}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent
        side={side}
        sideOffset={6}
        className="border-border max-w-[17rem] border text-left leading-snug shadow-lg"
      >
        {label}
      </TooltipContent>
    </Tooltip>
  );
}

export { Hint };
