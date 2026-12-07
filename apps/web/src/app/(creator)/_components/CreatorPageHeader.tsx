import { Logout01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { logoutAction } from "@/app/(auth)/actions";
import { initialsOf } from "@/helpers";
import { DEMO_CREATORS, isDemoMode } from "@/lib/demo";
import { requireCreator } from "@/lib/session";

import { DemoCreatorSwitcher } from "./DemoCreatorSwitcher";

// Centred title with the account pill on the right, like the top of each screen in Veel's app.
// A three-column grid rather than an absolute pill, so on a narrow phone the two never overlap.
export async function CreatorPageHeader({ title }: { title: string }) {
  const { creator } = await requireCreator();

  return (
    <header className="mb-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
      <h1 className="col-start-2 text-base font-semibold">{title}</h1>
      <div className="border-border/60 bg-card flex items-center gap-0.5 justify-self-end rounded-full border p-0.5">
        {isDemoMode ? (
          <DemoCreatorSwitcher currentName={creator.displayName} creators={DEMO_CREATORS} />
        ) : (
          <span
            title={creator.displayName}
            className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-full text-xs font-medium"
          >
            {initialsOf(creator.displayName)}
          </span>
        )}
        <form action={logoutAction}>
          <button
            type="submit"
            aria-label="Log out"
            data-testid="logout-button"
            className="text-muted-foreground hover:text-foreground flex size-7 items-center justify-center rounded-full transition-colors"
          >
            <HugeiconsIcon icon={Logout01Icon} className="size-4" />
          </button>
        </form>
      </div>
    </header>
  );
}
