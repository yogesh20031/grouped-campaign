import Link from "next/link";
import type { ReactNode } from "react";

import { Badge, Button } from "@gc/ui";

type PreviewSectionProps = {
  title: string;
  description: string;
  editHref: string;
  missingCount: number;
  children: ReactNode;
};

export function PreviewSection({
  title,
  description,
  editHref,
  missingCount,
  children,
}: PreviewSectionProps) {
  return (
    <section className="space-y-3 rounded-2xl border p-4" aria-label={title}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-semibold">{title}</h3>
            {missingCount > 0 && <Badge variant="warningSoft">{missingCount} missing</Badge>}
          </div>
          <p className="text-muted-foreground text-xs">{description}</p>
        </div>
        <Button asChild variant="outline" size="sm" dataTestId={`edit-${title}`}>
          <Link href={editHref}>Edit details</Link>
        </Button>
      </div>
      <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">{children}</dl>
    </section>
  );
}
