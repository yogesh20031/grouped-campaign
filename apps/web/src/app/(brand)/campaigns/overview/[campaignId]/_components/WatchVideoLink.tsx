import { Play } from "lucide-react";

// Signed storage links expire after an hour, so the page fetches a fresh one on every load.
export function WatchVideoLink({ href, testId }: { href: string; testId: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-medium"
      data-testid={testId}
    >
      <Play className="size-3.5" aria-hidden />
      Watch
    </a>
  );
}
