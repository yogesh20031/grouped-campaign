import type { ReactNode } from "react";

import { AppShell } from "@/components/AppShell";
import { requireCreator } from "@/lib/session";

const CREATOR_LINKS = [{ href: "/creator/jobs", label: "Jobs" }];

export default async function CreatorLayout({ children }: { children: ReactNode }) {
  const { creator } = await requireCreator();
  return (
    <AppShell name={creator.displayName} detail="Creator" links={CREATOR_LINKS}>
      {children}
    </AppShell>
  );
}
