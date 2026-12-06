"use client";

import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useTransition } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@gc/ui";

import { switchBrandAction } from "@/lib/demo-actions";

type DemoBrandSwitcherProps = {
  currentName: string;
  brands: { email: string; name: string }[];
};

// Demo mode only: jump between the seeded brands without logging out.
export function DemoBrandSwitcher({ currentName, brands }: DemoBrandSwitcherProps) {
  const [isSwitching, startSwitch] = useTransition();
  const others = brands.filter((brand) => brand.name !== currentName);

  return (
    <DropdownMenu dataTestId="demo-brand-switcher">
      <DropdownMenuTrigger
        dataTestId="demo-brand-switcher-trigger"
        className="hover:bg-sidebar-accent flex min-w-0 flex-1 items-center gap-1 rounded-md px-1 py-1 text-left text-sm font-medium group-data-[collapsible=icon]:hidden"
      >
        <span className="truncate">{isSwitching ? "Switching…" : currentName}</span>
        <HugeiconsIcon icon={ArrowDown01Icon} className="size-4 shrink-0" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        dataTestId="demo-brand-switcher-menu"
        side="top"
        align="start"
        className="w-56"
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
            {brand.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
