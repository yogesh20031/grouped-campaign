"use client";

import { useTransition } from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@gc/ui";

import { initialsOf } from "@/helpers";
import { switchCreatorAction } from "@/lib/demo-actions";

type DemoCreatorSwitcherProps = {
  currentName: string;
  creators: { email: string; name: string }[];
};

// Demo mode only: jump between the seeded creators without logging out, like the brand sidebar's switcher.
export function DemoCreatorSwitcher({ currentName, creators }: DemoCreatorSwitcherProps) {
  const [isSwitching, startSwitch] = useTransition();
  const others = creators.filter((creator) => creator.name !== currentName);

  return (
    <DropdownMenu dataTestId="demo-creator-switcher">
      <DropdownMenuTrigger
        dataTestId="demo-creator-switcher-trigger"
        aria-label={`Switch creator, currently ${currentName}`}
        className="bg-primary text-primary-foreground flex size-7 items-center justify-center rounded-full text-xs font-medium transition-opacity hover:opacity-90 disabled:opacity-50"
        disabled={isSwitching}
      >
        {initialsOf(currentName)}
      </DropdownMenuTrigger>
      {/* The menu renders in a portal outside the dark creator app, so it opts into dark itself. */}
      <DropdownMenuContent
        dataTestId="demo-creator-switcher-menu"
        align="end"
        className="dark w-44"
      >
        <DropdownMenuLabel>Switch creator (demo)</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {others.map((creator) => (
          <DropdownMenuItem
            key={creator.email}
            dataTestId={`switch-to-creator-${creator.name}`}
            disabled={isSwitching}
            onSelect={() =>
              startSwitch(async () => {
                await switchCreatorAction(creator.email);
              })
            }
          >
            {creator.name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
