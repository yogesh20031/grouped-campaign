import type { ReactNode } from "react";

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@gc/ui";

import { DEMO_BRANDS, isDemoMode } from "@/lib/demo";

import { CreatorPhone } from "./CreatorPhone";
import type { NavEntry } from "./nav-sections";
import { SideNav } from "./SideNav";

type AppShellProps = {
  workspaceName: string;
  userName: string;
  sections: NavEntry[];
  children: ReactNode;
};

export function AppShell({ workspaceName, userName, sections, children }: AppShellProps) {
  return (
    <SidebarProvider>
      <SideNav
        workspaceName={workspaceName}
        userName={userName}
        entries={sections}
        demoBrands={isDemoMode ? DEMO_BRANDS : undefined}
      />
      <SidebarInset>
        <header className="border-border flex h-14 items-center border-b px-4 lg:hidden">
          <SidebarTrigger dataTestId="mobile-menu" aria-label="Open menu" />
        </header>
        <div className="flex w-full">
          <main className="@container mx-auto w-full max-w-6xl min-w-0 p-4 sm:p-6">{children}</main>
          {/* Needs room beside the page, so it shows from xl up. */}
          <aside className="border-border hidden shrink-0 border-l px-6 py-6 xl:block">
            <div className="sticky top-6">
              <CreatorPhone />
            </div>
          </aside>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
