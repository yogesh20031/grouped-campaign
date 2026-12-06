import type { ReactNode } from "react";

type PreviewRowProps = { label: string; children: ReactNode };

export function PreviewRow({ label, children }: PreviewRowProps) {
  return (
    <div className="min-w-0">
      <dt className="text-muted-foreground text-xs">{label}</dt>
      <dd className="break-words">
        {children || <span className="text-muted-foreground">Not set</span>}
      </dd>
    </div>
  );
}
