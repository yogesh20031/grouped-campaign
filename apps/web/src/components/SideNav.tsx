"use client";

import { ArrowDown01Icon, Logout01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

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
} from "@gc/ui";

import { logoutAction } from "@/app/(auth)/actions";
import { createCampaignAction } from "@/app/(wizard)/onboarding/actions";

import { DemoBrandSwitcher } from "./DemoBrandSwitcher";
import type { NavEntry, NavGroup, NavLink } from "./nav-sections";
import { isNavGroup } from "./nav-sections";
import { VeelLogo } from "./VeelLogo";

type SideNavProps = {
  name: string;
  entries: NavEntry[];
  // Seeded brands to switch between; only passed in demo mode.
  demoBrands?: { email: string; name: string }[];
};

export function SideNav({ name, entries, demoBrands }: SideNavProps) {
  const pathname = usePathname();
  const isActive = (link: NavLink) => Boolean(link.href && pathname.startsWith(link.href));

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="gap-4 px-4 pt-5">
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
        <form action={createCampaignAction}>
          <Button
            type="submit"
            className="w-full"
            dataTestId="sidebar-create-campaign"
            aria-label="Create campaign"
          >
            <HugeiconsIcon icon={PlusSignIcon} className="size-4" />
            <span className="group-data-[collapsible=icon]:hidden">Create campaign</span>
          </Button>
        </form>
      </SidebarHeader>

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
      </SidebarContent>

      <SidebarFooter className="border-border border-t p-3">
        <div className="flex items-center gap-3">
          <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold">
            {initialsOf(name)}
          </span>
          {demoBrands ? (
            <DemoBrandSwitcher currentName={name} brands={demoBrands} />
          ) : (
            <p className="min-w-0 flex-1 truncate text-sm font-medium group-data-[collapsible=icon]:hidden">
              {name}
            </p>
          )}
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

type NavGroupItemProps = { group: NavGroup; isActive: (link: NavLink) => boolean };

function NavGroupItem({ group, isActive }: NavGroupItemProps) {
  const hasActiveChild = group.children.some(isActive);
  return (
    <Collapsible asChild defaultOpen={hasActiveChild} className="group/collapsible">
      <SidebarMenuItem>
        <CollapsibleTrigger asChild dataTestId={`nav-group-trigger-${group.label}`}>
          <SidebarMenuButton
            tooltip={group.label}
            hasItems
            hasActiveChild={hasActiveChild}
            dataTestId={`nav-group-${group.label}`}
          >
            <HugeiconsIcon icon={group.icon} className="size-4" />
            <span>{group.label}</span>
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              className="ml-auto size-4 transition-transform group-data-[state=open]/collapsible:rotate-180"
            />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent dataTestId={`nav-group-content-${group.label}`}>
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

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}
