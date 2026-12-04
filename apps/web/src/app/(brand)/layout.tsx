import type { ReactNode } from "react";

import { AppShell } from "@/components/AppShell";
import { requireBrand } from "@/lib/session";

const BRAND_LINKS = [{ href: "/campaigns", label: "Campaigns" }];

const PLAN_LABELS: Record<string, string> = { FREE: "Free plan", STARTER: "Starter plan", PRO: "Pro plan" };

export default async function BrandLayout({ children }: { children: ReactNode }) {
  const { business } = await requireBrand();
  return (
    <AppShell
      name={business.name}
      detail={PLAN_LABELS[business.planType] ?? business.planType}
      links={BRAND_LINKS}
    >
      {children}
    </AppShell>
  );
}
