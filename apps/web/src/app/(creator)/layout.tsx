import type { ReactNode } from "react";

import { PhoneFrame } from "@/components/PhoneFrame";
import { VeelLogo } from "@/components/VeelLogo";
import { requireCreator } from "@/lib/session";
import { isPhoneSurface } from "@/lib/surface";

import { CreatorTabBar } from "./_components/CreatorTabBar";
import { PhoneAutoRefresh } from "./_components/PhoneAutoRefresh";

// Creators use Veel's mobile app, so creator screens always look like a phone. Inside the phone beside the
// brand screens (/phone/...) the parent page draws the frame; opened directly, this layout draws its own,
// and on a real phone the frame drops away and the app fills the screen.
export default async function CreatorLayout({ children }: { children: ReactNode }) {
  const { creator } = await requireCreator();
  const header = (
    <header className="flex items-center justify-between pb-4">
      <VeelLogo className="h-6" />
      <p className="text-muted-foreground truncate text-sm">{creator.displayName}</p>
    </header>
  );

  if (await isPhoneSurface()) {
    return (
      <div className="flex h-dvh flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-8">
          {header}
          {children}
        </div>
        <CreatorTabBar />
        <PhoneAutoRefresh />
      </div>
    );
  }

  return (
    <div className="bg-primary/10 flex min-h-dvh items-center justify-center sm:py-8">
      <PhoneFrame
        dataTestId="creator-app"
        className="max-sm:h-dvh max-sm:w-full max-sm:rounded-none max-sm:border-0 max-sm:pt-4 max-sm:shadow-none max-sm:[&>[data-slot=notch]]:hidden sm:h-200 sm:w-100"
        footer={<CreatorTabBar />}
      >
        {header}
        {children}
      </PhoneFrame>
    </div>
  );
}
