"use client";

import {
  AiUserIcon,
  ArrowRight01Icon,
  Logout01Icon,
  MenuCollapseIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarTrigger,
} from "@gc/ui";

import { logoutAction } from "@/app/(auth)/actions";

import { initialsOf } from "@/helpers";

import { DemoBrandSwitcher } from "./DemoBrandSwitcher";
import type { NavEntry, NavGroup, NavLink } from "./nav-sections";
import { BRAND_NAV_FOOTER, isNavGroup } from "./nav-sections";
import { VeelLogo } from "./VeelLogo";
import { WorkspaceIdentity } from "./WorkspaceIdentity";

type SideNavProps = {
  workspaceName: string;
  userName: string;
  entries: NavEntry[];
  // Seeded brands to switch between; only passed in demo mode.
  demoBrands?: { email: string; name: string }[];
};

export function SideNav({ workspaceName, userName, entries, demoBrands }: SideNavProps) {
  const pathname = usePathname();
  const isActive = (link: NavLink) => Boolean(link.href && pathname.startsWith(link.href));

  return (
    <Sidebar collapsible="icon" innerClassName="rounded-none border-y-0 border-l-0 shadow-none">
      <SidebarHeader className="gap-3 px-2 pt-1 group-data-[collapsible=icon]:px-0">
        <div className="flex items-center justify-between gap-2 group-data-[collapsible=icon]:flex-col">
          <Link href="/campaigns" aria-label="Veel home">
            <span className="group-data-[collapsible=icon]:hidden">
              <VeelLogo />
            </span>
            <Image
              src="/veel-mark.svg"
              alt=""
              width={32}
              height={32}
              className="hidden size-8 group-data-[collapsible=icon]:block"
            />
          </Link>
          <SidebarTrigger
            dataTestId="sidebar-collapse"
            className="text-muted-foreground hover:text-foreground"
          >
            <HugeiconsIcon icon={MenuCollapseIcon} className="size-5" />
          </SidebarTrigger>
        </div>

        {demoBrands ? (
          <DemoBrandSwitcher currentName={workspaceName} brands={demoBrands} />
        ) : (
          <div className="flex items-center gap-3">
            <WorkspaceIdentity name={workspaceName} />
          </div>
        )}
      </SidebarHeader>

      <AgentBanner />

      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {entries.map((entry) =>
              isNavGroup(entry) ? (
                <NavGroupItem key={entry.label} group={entry} isActive={isActive} />
              ) : (
                <SidebarMenuItem key={entry.label}>
                  <NavLinkButton link={entry} isActive={isActive(entry)} />
                </SidebarMenuItem>
              ),
            )}
          </SidebarMenu>
        </SidebarGroup>

        <SidebarGroup className="mt-auto">
          <SidebarMenu>
            {BRAND_NAV_FOOTER.map((link) => (
              <SidebarMenuItem key={link.label}>
                <NavLinkButton link={link} isActive={isActive(link)} />
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-border -mx-3 border-t px-5 pt-4 group-data-[collapsible=icon]:-mx-2 group-data-[collapsible=icon]:px-2">
        <div className="flex items-center gap-3">
          <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
            {initialsOf(userName)}
          </span>
          <p className="min-w-0 flex-1 truncate text-sm font-medium group-data-[collapsible=icon]:hidden">
            {userName}
          </p>
          <form action={logoutAction} className="group-data-[collapsible=icon]:hidden">
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              aria-label="Log out"
              dataTestId="logout-button"
            >
              <HugeiconsIcon icon={Logout01Icon} className="size-4" />
            </Button>
          </form>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}

// Veel's AI agent, shown as a highlighted row above the nav. Not built in this app yet.
function AgentBanner() {
  return (
    <div
      aria-disabled
      data-testid="nav-ai-agent"
      className="border-border from-primary/20 -mx-3 flex items-center gap-3 border-y bg-linear-to-r to-amber-400/10 px-5 py-3 group-data-[collapsible=icon]:-mx-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2"
    >
      <span className="bg-primary/15 text-primary flex size-9 shrink-0 items-center justify-center rounded-full">
        <HugeiconsIcon icon={AiUserIcon} className="size-5" />
      </span>
      <span className="min-w-0 group-data-[collapsible=icon]:hidden">
        <span className="block text-sm font-semibold">Sis</span>
        <span className="text-muted-foreground block truncate text-xs">
          AI social media marketing manager
        </span>
      </span>
    </div>
  );
}

type NavGroupItemProps = { group: NavGroup; isActive: (link: NavLink) => boolean };

function NavGroupItem({ group, isActive }: NavGroupItemProps) {
  const hasActiveChild = group.children.some(isActive);
  // Tracked here so the sidebar marks the group only while it's closed; open, the active page shows it.
  const [isOpen, setIsOpen] = useState(hasActiveChild);
  return (
    <Collapsible asChild open={isOpen} onOpenChange={setIsOpen} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild dataTestId={`nav-group-trigger-${group.label}`}>
          <SidebarMenuButton
            tooltip={group.label}
            hasItems
            hasActiveChild={hasActiveChild}
            isCollapsibleOpen={isOpen}
            dataTestId={`nav-group-${group.label}`}
          >
            <HugeiconsIcon icon={group.icon} className="size-4" />
            <span>{group.label}</span>
            <HugeiconsIcon
              icon={ArrowRight01Icon}
              className="ml-auto size-4 transition-transform group-data-[state=open]/collapsible:rotate-90"
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent
          dataTestId={`nav-group-content-${group.label}`}
          className="data-[state=open]:animate-none data-[state=open]:overflow-visible"
        >
          <SidebarMenuSub>
            {group.children.map((link) => (
              <SidebarMenuSubItem key={link.label}>
                <NavSubLink link={link} isActive={isActive(link)} />
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

// Items without an href aren't built here; they look like merope's but don't go anywhere.
function NavLinkButton({ link, isActive }: { link: NavLink; isActive: boolean }) {
  const content = (
    <>
      <HugeiconsIcon icon={link.icon} className="size-4" />
      <span>{link.label}</span>
    </>
  );
  if (!link.href) {
    return (
      <SidebarMenuButton
        tooltip={link.label}
        aria-disabled
        className="cursor-default"
        dataTestId={`nav-${link.label}`}
      >
        {content}
      </SidebarMenuButton>
    );
  }
  return (
    <SidebarMenuButton
      asChild
      isActive={isActive}
      tooltip={link.label}
      dataTestId={`nav-${link.label}`}
    >
      <Link href={link.href}>{content}</Link>
    </SidebarMenuButton>
  );
}

function NavSubLink({ link, isActive }: { link: NavLink; isActive: boolean }) {
  const content = (
    <>
      <HugeiconsIcon icon={link.icon} className="size-3.5" />
      <span>{link.label}</span>
    </>
  );
  if (!link.href) {
    return (
      <SidebarMenuSubButton
        aria-disabled
        className="cursor-default"
        data-testid={`nav-${link.label}`}
      >
        {content}
      </SidebarMenuSubButton>
    );
  }
  return (
    <SidebarMenuSubButton asChild isActive={isActive} data-testid={`nav-${link.label}`}>
      <Link href={link.href}>{content}</Link>
    </SidebarMenuSubButton>
  );
}
