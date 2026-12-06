import { FlimSlateIcon, Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

import { logoutAction } from "@/app/(auth)/actions";
import { surfacePath } from "@/lib/surface";

const TAB_CLASSES = "flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium";

// The creator app's bottom tabs. Jobs is the only creator page for now, so it is always the active tab.
export async function CreatorTabBar() {
  const jobsHref = await surfacePath("/creator/jobs");
  return (
    <nav aria-label="Main" className="border-border bg-card flex shrink-0 border-t px-4 pb-3">
      <Link href={jobsHref} className={`${TAB_CLASSES} text-primary`} data-testid="nav-Jobs">
        <HugeiconsIcon icon={FlimSlateIcon} className="size-5" />
        Jobs
      </Link>
      <form action={logoutAction} className="flex flex-1">
        <button
          type="submit"
          className={`${TAB_CLASSES} text-muted-foreground`}
          data-testid="logout-button"
        >
          <HugeiconsIcon icon={Logout01Icon} className="size-5" />
          Log out
        </button>
      </form>
    </nav>
  );
}
