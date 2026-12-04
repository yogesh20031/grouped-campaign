import type { LucideIcon } from "lucide-react";

export function CardIconTile({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <div className="bg-card border-border shrink-0 rounded-2xl border p-2.5">
      <Icon className="text-foreground size-5" aria-hidden />
    </div>
  );
}
