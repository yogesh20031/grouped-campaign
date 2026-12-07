import { redirect } from "next/navigation";

import { CreatorAuthPanel } from "@/app/(auth)/_components/CreatorAuthPanel";
import { VeelLogo } from "@/components/VeelLogo";
import { DEMO_CREATOR_LOGIN } from "@/lib/demo";
import { getSessionUser, homePathFor } from "@/lib/session";
import { surfacePath } from "@/lib/surface";

// The creator app's login. The phone beside the brand screens opens it at /phone/creator-login.
export default async function CreatorLoginPage() {
  const user = await getSessionUser();
  if (user) redirect(await surfacePath(homePathFor(user)));

  // Dark like the rest of the creator app. data-creator-phone also stops the light page behind it from
  // showing when the scroll bounces (see globals.css).
  return (
    <div data-creator-phone className="dark bg-background text-foreground min-h-dvh">
      <main className="mx-auto w-full max-w-sm space-y-6 px-5 py-8">
        <VeelLogo />
        <CreatorAuthPanel demoLogin={DEMO_CREATOR_LOGIN} />
      </main>
    </div>
  );
}
