import type { StatusMeta } from "../_lib/status-meta";

export function StatusPill({ meta }: { meta: StatusMeta }) {
  return (
    <span className="bg-primary/2 dark:bg-secondary inline-flex h-8 items-center gap-2 rounded-lg pr-3 pl-2">
      <span className={`size-2.5 shrink-0 rounded-full ${meta.dotClass}`} />
      <span className="text-sm font-medium">{meta.label}</span>
    </span>
  );
}
