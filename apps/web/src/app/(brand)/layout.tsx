import type { ReactNode } from "react";

import { AppShell } from "@/components/AppShell";
import { BRAND_NAV } from "@/components/nav-sections";
import { requireBrand } from "@/lib/session";

export default async function BrandLayout({ children }: { children: ReactNode }) {
  const { business } = await requireBrand();
  return (
    <AppShell name={business.name} sections={BRAND_NAV}>
      {children}
    </AppShell>
  );
}
