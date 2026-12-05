import { ChevronRight } from "lucide-react";
import Link from "next/link";

// Opens merope's review screen, where the brand watches and approves, pays, asks for changes or rejects.
export function ReviewVideoLink({ videoId, testId }: { videoId: string; testId: string }) {
  return (
    <Link
      href={`/campaigns/review/${videoId}`}
      className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-medium"
      data-testid={testId}
    >
      Review video
      <ChevronRight className="size-3.5" aria-hidden />
    </Link>
  );
}
