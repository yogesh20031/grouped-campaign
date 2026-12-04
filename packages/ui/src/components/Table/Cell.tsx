import * as React from "react";
import { cn } from "../../lib/utils";

import { TableCell } from "./Table";

/** Compact `TableCell` preset: tighter padding, smaller text — for data tables that sit in cards. */
function Cell({
  children,
  align,
  className,
}: {
  children: React.ReactNode;
  align?: "right";
  className?: string;
}) {
  return (
    <TableCell
      className={cn(
        "px-3 py-2.5 text-[13px]",
        align === "right" && "text-right font-medium tabular-nums",
        className,
      )}
    >
      {children}
    </TableCell>
  );
}

export { Cell };
