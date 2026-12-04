import type { ReactNode } from "react";
import { resolveIconSrc } from "../../helpers";
import { cn } from "../../lib/utils";
import { ChevronDown } from "lucide-react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../Collapsible";

export interface CaptionEditorShellProps {
  icon?: ReactNode | string | { src: string };
  platformLabel: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  collapsible?: boolean;
  children: ReactNode;
  /** Rendered below children inside the collapsible panel (e.g. request-creator tags). */
  footer?: ReactNode;
  className?: string;
}

export function CaptionEditorShell({
  icon,
  platformLabel,
  defaultOpen = true,
  open,
  onOpenChange,
  collapsible = true,
  children,
  footer,
  className,
}: CaptionEditorShellProps) {
  if (!collapsible) {
    return (
      <div
        className={cn(
          "bg-card border-border space-y-4 rounded-3xl border p-6",
          className,
        )}
      >
        <div className="flex items-center gap-2">
          {typeof icon === "string" ||
          (icon && typeof icon === "object" && "src" in icon) ? (
            <img
              src={typeof icon === "string" ? icon : icon.src}
              alt={platformLabel}
              className="size-5"
            />
          ) : (
            icon
          )}
          <span className="text-sm font-medium">{platformLabel}</span>
        </div>
        {children}
        {footer}
      </div>
    );
  }

  return (
    <Collapsible
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      className={cn("rounded-3xl border", className)}
    >
      <CollapsibleTrigger
        className="group flex w-full items-center justify-between gap-2 px-6 py-6"
        dataTestId={`caption-editor-trigger-${platformLabel.toLowerCase()}`}
      >
        <div className="flex items-center gap-2">
          {typeof icon === "string" ||
          (icon && typeof icon === "object" && "src" in icon) ? (
            <img
              src={resolveIconSrc(icon)}
              alt={platformLabel}
              className="size-5 rounded-full"
            />
          ) : (
            icon
          )}
          <span className="text-sm font-medium">{platformLabel}</span>
        </div>
        <ChevronDown className="text-muted-foreground size-4 transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent
        dataTestId="collapse content"
        className="space-y-4 px-6 pb-6"
      >
        {children}
        {footer}
      </CollapsibleContent>
    </Collapsible>
  );
}
