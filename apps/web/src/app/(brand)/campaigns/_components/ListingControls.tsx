"use client";

import { ArrowUpDown, LayoutGrid, List, Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@gc/ui";

import { DEFAULT_SORT, SORT_OPTIONS } from "../_lib/listing";
import type { ListingSearch } from "../_lib/listing";

const SEARCH_DELAY_MS = 300;

export function ListingControls({ search }: { search: ListingSearch }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState(search.name);

  const setParam = (key: keyof ListingSearch, value: string, fallback: string) => {
    const next = new URLSearchParams(params);
    if (value === fallback) next.delete(key);
    else next.set(key, value);
    const queryString = next.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  };

  // Typing updates the URL after a pause, so the server list re-filters once per word, not per key.
  useEffect(() => {
    if (query.trim() === search.name) return;
    const timer = setTimeout(() => setParam("name", query.trim(), ""), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  });

  const sortLabel = SORT_OPTIONS.find((option) => option.value === search.sort)?.label ?? "";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <InputGroup className="w-full sm:w-72" dataTestId="campaign-search-group">
        <InputGroupAddon dataTestId="campaign-search-icon">
          <Search className="size-4" aria-hidden />
        </InputGroupAddon>
        <InputGroupInput
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search campaigns"
          aria-label="Search campaigns"
          dataTestId="campaign-search"
        />
        {query && (
          <InputGroupAddon align="inline-end" dataTestId="campaign-search-clear-addon">
            <InputGroupButton
              size="icon-xs"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              dataTestId="campaign-search-clear"
            >
              <X className="size-4" />
            </InputGroupButton>
          </InputGroupAddon>
        )}
      </InputGroup>

      <DropdownMenu dataTestId="campaign-sort-menu">
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild dataTestId="campaign-sort-trigger">
              <Button variant="outline" size="icon" aria-label="Sort" dataTestId="campaign-sort">
                <ArrowUpDown className="size-4" />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent>Sort: {sortLabel}</TooltipContent>
        </Tooltip>
        <DropdownMenuContent align="end" dataTestId="campaign-sort-content">
          <DropdownMenuLabel>Sort by</DropdownMenuLabel>
          <DropdownMenuRadioGroup
            value={search.sort}
            onValueChange={(value) => setParam("sort", value, DEFAULT_SORT)}
          >
            {SORT_OPTIONS.map((option) => (
              <DropdownMenuRadioItem
                key={option.value}
                value={option.value}
                dataTestId={`campaign-sort-${option.value}`}
              >
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <div
        className="bg-muted flex items-center gap-1 rounded-lg p-1"
        role="group"
        aria-label="View"
      >
        <ViewButton
          label="Grid"
          icon={LayoutGrid}
          isActive={search.view === "grid"}
          onClick={() => setParam("view", "grid", "grid")}
        />
        <ViewButton
          label="List"
          icon={List}
          isActive={search.view === "list"}
          onClick={() => setParam("view", "list", "grid")}
        />
      </div>
    </div>
  );
}

type ViewButtonProps = { label: string; icon: typeof List; isActive: boolean; onClick: () => void };

function ViewButton({ label, icon: Icon, isActive, onClick }: ViewButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={isActive ? "default" : "ghost"}
          size="icon"
          className="size-8"
          aria-label={label}
          aria-pressed={isActive}
          onClick={onClick}
          dataTestId={`campaign-view-${label.toLowerCase()}`}
        >
          <Icon className="size-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
