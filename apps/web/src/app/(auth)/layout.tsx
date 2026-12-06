import type { ReactNode } from "react";

import { CreatorPhone } from "@/components/CreatorPhone";
import { VeelLogo } from "@/components/VeelLogo";

import { AuthWelcomePanel } from "./_components/AuthWelcomePanel";

// Atlas's split (welcome panel, then the brand form), plus the live creator app in a phone on the right ~30%.
// The welcome panel needs `xl` to fit next to both; below `lg` the phone stacks under the brand form.
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh w-full lg:h-dvh lg:grid-cols-[1fr_30%] lg:overflow-hidden xl:grid-cols-[1fr_1fr_30%]">
      <div className="max-xl:hidden xl:min-h-0">
        <AuthWelcomePanel />
      </div>
      <main className="bg-card mx-4 my-8 flex flex-col justify-center rounded-3xl px-6 py-8 md:mx-12 md:px-12 lg:mr-0 lg:overflow-y-auto xl:ml-0 xl:rounded-l-none">
        <div className="mx-auto w-full max-w-md space-y-6">
          <VeelLogo />
          {children}
        </div>
      </main>
      <aside className="bg-primary/10 mx-4 mb-8 flex items-center justify-center rounded-3xl py-8 md:mx-12 lg:my-8 lg:mr-12 lg:ml-6 lg:py-0">
        <CreatorPhone />
      </aside>
    </div>
  );
}
