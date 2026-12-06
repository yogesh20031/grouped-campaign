import Link from "next/link";
import type { ReactNode } from "react";

import { VeelLogo } from "@/components/VeelLogo";
import { requireBrand } from "@/lib/session";

export default async function WizardLayout({ children }: { children: ReactNode }) {
  const { business } = await requireBrand();
  return (
    <div className="min-h-dvh">
      <header className="bg-card border-border border-b">
        <div className="mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/campaigns">
            <VeelLogo />
          </Link>
          <p className="text-muted-foreground text-sm">{business.name}</p>
        </div>
      </header>
      <main className="mx-auto w-full max-w-screen-2xl p-4 pb-16 sm:p-6">{children}</main>
    </div>
  );
}
