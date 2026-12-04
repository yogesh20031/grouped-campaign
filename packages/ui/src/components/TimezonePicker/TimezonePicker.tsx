"use client";

import { useId, useMemo, useState } from "react";
import {
  getTimezoneAbbreviation,
  normalizeTimezone,
} from "../../lib/timezone-utils";
import { cn } from "../../lib/utils";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { CheckIcon } from "lucide-react";

import { Badge } from "../Badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "../Command";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover";
import { selectTriggerVariants } from "../Select/selectVariants";

interface TimezonePickerProps {
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  dataTestId?: string;
  triggerLabel?: "full" | "name";
  /** Extra classes for the trigger, so a host can match its own fields. */
  className?: string;
  disabled?: boolean;
}

export function TimezonePicker({
  value: controlledValue,
  onValueChange,
  placeholder = "Select timezone",
  dataTestId = "timezone-picker",
  triggerLabel = "full",
  className,
  disabled,
}: TimezonePickerProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [internalValue, setInternalValue] = useState(controlledValue ?? "");

  const value = normalizeTimezone(controlledValue ?? internalValue);
  const setValue = (v: string) => {
    setInternalValue(v);
    onValueChange?.(v);
  };

  const formattedTimezones = useMemo(() => {
    const timezones = new Set(
      Intl.supportedValuesOf("timeZone").map(normalizeTimezone),
    );
    timezones.add("UTC");
    return [...timezones]
      .filter((timezone) => timezone === "UTC" || !timezone.startsWith("Etc/"))
      .map((timezone) => {
        const formatter = new Intl.DateTimeFormat("en", {
          timeZone: timezone,
          timeZoneName: "shortOffset",
        });
        const offset =
          formatter
            .formatToParts(new Date())
            .find((p) => p.type === "timeZoneName")?.value ?? "";
        const modifiedOffset =
          offset === "GMT" ? "UTC+0" : offset.replace("GMT", "UTC");
        const abbreviation = getTimezoneAbbreviation(timezone);
        const name = timezone.replace(/_/g, " ");

        return {
          value: timezone,
          // UTC's abbreviation just repeats the label
          abbreviation: abbreviation !== "UTC" ? abbreviation : null,
          name,
          label: `(${modifiedOffset}) ${name}`,
          numericOffset: (() => {
            const cleaned = offset.replace("GMT", "") || "+0";
            const match = cleaned.match(/^([+-]?)(\d{1,2})(?::?(\d{2}))?$/);
            if (!match) return 0;
            const sign = match[1] === "-" ? -1 : 1;
            const hours = Number(match[2]);
            const minutes = Number(match[3] || "0");
            return sign * (hours * 60 + minutes);
          })(),
        };
      })
      .sort((a, b) => a.numericOffset - b.numericOffset);
  }, []);

  const selected = formattedTimezones.find((tz) => tz.value === value);
  const showsNameOnly = triggerLabel === "name";

  return (
    <div className="*:not-first:mt-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger dataTestId={dataTestId} asChild>
          <button
            id={id}
            type="button"
            data-testid={dataTestId}
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              selectTriggerVariants(),
              "border-primary/10 rounded-full border px-4",
              value && "text-primary dark:text-text-primary",
              className,
            )}
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-left",
                !value && "text-muted-foreground",
              )}
            >
              {(showsNameOnly ? selected?.name : selected?.label) ??
                placeholder}
            </span>
            {!showsNameOnly && selected?.abbreviation && (
              <Badge variant="primarySoft">{selected.abbreviation}</Badge>
            )}
            <HugeiconsIcon
              icon={ArrowDown01Icon}
              className="text-text-secondary size-4.5 opacity-70"
              aria-hidden="true"
            />
          </button>
        </PopoverTrigger>
        <PopoverContent
          className="border-input bg-card hover:bg-primary/5 focus:bg-primary/5 w-full min-w-[var(--radix-popper-anchor-width)] p-0"
          align="center"
        >
          <Command>
            <CommandInput
              dataTestId="timezone-command-input"
              placeholder="Search timezone..."
            />
            <CommandList
              className="max-h-[300px] overflow-x-hidden overflow-y-auto"
              onWheel={(e) => e.stopPropagation()}
            >
              <CommandEmpty>No timezone found.</CommandEmpty>
              <CommandGroup>
                {formattedTimezones.map(
                  ({ value: itemValue, label: itemLabel, abbreviation }) => (
                    <CommandItem
                      key={itemValue}
                      value={itemValue}
                      keywords={
                        abbreviation ? [itemLabel, abbreviation] : [itemLabel]
                      }
                      className="hover:bg-primary/5 focus:bg-primary/5"
                      onSelect={(v) => {
                        setValue(v === value ? "" : v);
                        setOpen(false);
                      }}
                    >
                      {itemLabel}
                      {abbreviation && (
                        <Badge variant="primarySoft">{abbreviation}</Badge>
                      )}
                      {value === itemValue && (
                        <CheckIcon size={16} className="ml-auto" />
                      )}
                    </CommandItem>
                  ),
                )}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
