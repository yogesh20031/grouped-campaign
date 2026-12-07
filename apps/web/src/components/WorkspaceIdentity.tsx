import { initialsOf } from "@/helpers";

// The brand's square avatar with its name and a "Your workspace" caption, as at the top of Veel's sidebar.
export function WorkspaceIdentity({ name }: { name: string }) {
  return (
    <>
      <span className="bg-primary/80 text-primary-foreground flex size-10 shrink-0 items-center justify-center rounded-lg text-sm font-semibold">
        {initialsOf(name).charAt(0)}
      </span>
      <span className="min-w-0 flex-1 text-left group-data-[collapsible=icon]:hidden">
        <span className="block truncate text-sm font-semibold">{name}</span>
        <span className="text-muted-foreground block truncate text-xs">Your workspace</span>
      </span>
    </>
  );
}
