"use client";

import { usePathname, useRouter } from "next/navigation";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@gc/ui";

import { CONTENT_FILTERS } from "../_lib/content-filters";
import type { ContentFilter } from "../_lib/content-filters";

export function ContentStatusFilter({ value }: { value: ContentFilter }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <Select
      value={value}
      onValueChange={(next) =>
        router.replace(next === "all" ? pathname : `${pathname}?status=${next}`, { scroll: false })
      }
      dataTestId="content-status-filter"
    >
      <SelectTrigger className="w-52" dataTestId="content-status-trigger">
        <SelectValue dataTestId="content-status-value" />
      </SelectTrigger>
      <SelectContent dataTestId="content-status-options">
        {CONTENT_FILTERS.map((filter) => (
          <SelectItem
            key={filter.value}
            value={filter.value}
            dataTestId={`content-status-${filter.value}`}
          >
            {filter.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
