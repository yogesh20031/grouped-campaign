import {
  AiVideoIcon,
  Home01Icon,
  PlusSignIcon,
  UserGroupIcon,
  Wallet01Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { HugeiconsIcon } from "@hugeicons/react";
import Link from "next/link";

import { surfacePath } from "@/lib/surface";

const TAB_CLASSES = "flex flex-1 flex-col items-center gap-1 py-2 text-xs font-medium";

// The bottom tabs of Veel's creator app. Only Collab (the jobs list) exists in this prototype; the
// rest are drawn so the screen matches the real app, and are disabled.
export async function CreatorTabBar() {
  const collabHref = await surfacePath("/creator/jobs");

  return (
    <nav
      aria-label="Main"
      className="border-border/60 bg-background flex shrink-0 items-end border-t px-2 pt-1 pb-3"
    >
      <UnavailableTab icon={Home01Icon} label="Home" />
      <Link
        href={collabHref}
        aria-current="page"
        className={`${TAB_CLASSES} text-foreground`}
        data-testid="nav-Collab"
      >
        <HugeiconsIcon icon={UserGroupIcon} className="size-6" />
        Collab
      </Link>
      <div className="flex flex-1 justify-center">
        <button
          type="button"
          disabled
          aria-label="Create (not in this demo)"
          className="bg-primary text-primary-foreground shadow-primary/40 -mt-6 flex size-14 items-center justify-center rounded-full shadow-lg"
        >
          <HugeiconsIcon icon={PlusSignIcon} className="size-6" />
        </button>
      </div>
      <UnavailableTab icon={Wallet01Icon} label="Wallet" />
      <UnavailableTab icon={AiVideoIcon} label="Feed" />
    </nav>
  );
}

function UnavailableTab({ icon, label }: { icon: IconSvgElement; label: string }) {
  return (
    <button
      type="button"
      disabled
      title="Not in this demo"
      className={`${TAB_CLASSES} text-muted-foreground`}
    >
      <HugeiconsIcon icon={icon} className="size-6" />
      {label}
    </button>
  );
}
