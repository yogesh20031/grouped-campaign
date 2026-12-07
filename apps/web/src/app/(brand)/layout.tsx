import type { ReactNode } from "react";

import { AppShell } from "@/components/AppShell";
import { BRAND_NAV } from "@/components/nav-sections";
import { requireBrand } from "@/lib/session";

export default async function BrandLayout({ children }: { children: ReactNode }) {
  const { user, business } = await requireBrand();
  return (
    <AppShell workspaceName={business.name} userName={user.fullName} sections={BRAND_NAV}>
      {children}
    </AppShell>
  );
}
