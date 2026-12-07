"use client";

import { ArrowDown01Icon, CrownIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState, useTransition } from "react";

import { brandPlanName } from "@gc/shared";
import {
  Badge,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@gc/ui";

import { fetchDemoBrandPlansAction, switchBrandAction } from "@/lib/demo-actions";

import { WorkspaceIdentity } from "./WorkspaceIdentity";

type DemoBrand = { email: string; name: string };

type DemoBrandSwitcherProps = {
  currentName: string;
  brands: DemoBrand[];
};

// Demo mode only: jump between the seeded brands without logging out.
export function DemoBrandSwitcher({ currentName, brands }: DemoBrandSwitcherProps) {
  const [isSwitching, startSwitch] = useTransition();
  const [planByEmail, setPlanByEmail] = useState<Record<string, string>>({});
  const others = brands.filter((brand) => brand.name !== currentName);

  // Plans are fetched on open rather than on every page load, and again each time so a plan
  // bought mid-demo shows up.
  const handleOpenChange = async (isOpen: boolean) => {
    if (isOpen) setPlanByEmail(await fetchDemoBrandPlansAction());
  };

  return (
    <DropdownMenu dataTestId="demo-brand-switcher" onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        dataTestId="demo-brand-switcher-trigger"
        className="hover:bg-sidebar-accent -mx-2 flex w-[calc(100%+1rem)] min-w-0 items-center gap-3 rounded-lg px-2 py-1.5 group-data-[collapsible=icon]:mx-0 group-data-[collapsible=icon]:w-auto group-data-[collapsible=icon]:p-0"
      >
        <WorkspaceIdentity name={isSwitching ? "Switching…" : currentName} />
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          className="text-muted-foreground size-4 shrink-0 group-data-[collapsible=icon]:hidden"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        dataTestId="demo-brand-switcher-menu"
        side="bottom"
        align="start"
        className="w-64"
      >
        <DropdownMenuLabel>Switch brand (demo)</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {others.map((brand) => (
          <DropdownMenuItem
            key={brand.email}
            dataTestId={`switch-to-${brand.name}`}
            disabled={isSwitching}
            onSelect={() =>
              startSwitch(async () => {
                await switchBrandAction(brand.email);
              })
            }
          >
            <BrandOption
              name={brand.name}
              planName={brandPlanName(planByEmail[brand.email] ?? "")}
            />
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function BrandOption({ name, planName }: { name: string; planName: string | undefined }) {
  return (
    <span className="flex w-full items-center justify-between gap-2">
      <span className={cn("truncate", planName && "text-primary font-medium")}>{name}</span>
      {planName && (
        <Badge variant="primarySoft" data-testid={`switch-plan-${name}`}>
          <HugeiconsIcon icon={CrownIcon} />
          {planName}
        </Badge>
      )}
    </span>
  );
}
