import * as React from "react";
import { cn } from "../../lib/utils";

import { InfoTip } from "../InfoTip";
import { TableHead } from "./Table";

/** Compact `TableHead` preset: microcopy caps, tight padding, an optional `InfoTip` — for data tables that sit in cards. */
function ColHead({
  children,
  align,
  info,
}: {
  children: React.ReactNode;
  align?: "right";
  /** How this column is derived. Omit where the header already says it. */
  info?: React.ReactNode;
}) {
  return (
    <TableHead
      className={cn(
        "text-muted-foreground h-9 px-3 text-[10px] font-medium tracking-wide uppercase",
        align === "right" && "text-right",
      )}
    >
      {info ? (
        <span className="inline-flex items-center gap-1">
          {children}
          <InfoTip label={info} />
        </span>
      ) : (
        children
      )}
    </TableHead>
  );
}

export { ColHead };
