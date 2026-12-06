import type { ReactNode } from "react";

import { VeelLogo } from "@/components/VeelLogo";

export default function InvitationLayout({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-6 p-6">
      <div className="flex justify-center">
        <VeelLogo />
      </div>
      {children}
    </main>
  );
}
