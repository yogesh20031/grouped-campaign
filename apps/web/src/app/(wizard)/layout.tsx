import Link from "next/link";
import type { ReactNode } from "react";

import { requireBrand } from "@/lib/session";

export default async function WizardLayout({ children }: { children: ReactNode }) {
  const { business } = await requireBrand();
  return (
    <div className="min-h-dvh">
      <header className="bg-card border-border border-b">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/campaigns" className="text-primary text-xl font-semibold">
            Veel
          </Link>
          <p className="text-muted-foreground text-sm">{business.name}</p>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl p-4 pb-16 sm:p-6">{children}</main>
    </div>
  );
}
