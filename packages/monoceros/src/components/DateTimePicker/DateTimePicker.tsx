"use client";

import * as React from "react";
import { useEffect } from "react";
import { Button } from "../Button";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover";
import { ScrollArea } from "../ScrollArea/ScrollArea";
import { cn } from "../../lib/utils";
import { format, isSameDay } from "date-fns";
import { CalendarClock } from "lucide-react";

import { CalendarPicker } from "../CalendarPicker";

interface DateTimePickerProps {
  onChange?: (date: Date | undefined) => void;
  value?: Date | null;
  defaultValue?: Date | undefined;
  is12Hour?: boolean;
  dataTestId?: string;
  dataEcho?: string;
  placeholder?: string;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
  className?: string;
  minDate?: Date;
  disablePast?: boolean;
  unselect?: boolean;
  disabledDateRanges?: Array<{ from: Date; to: Date }>;
  disabledTimeChecker?: (
    type: "hour" | "minute" | "ampm",
    value: string,
  ) => boolean;
  side?: React.ComponentProps<typeof PopoverContent>["side"];
  avoidCollisions?: boolean;
}

const DateTimePicker: React.FC<DateTimePickerProps> = ({
  onChange,
  value,
  defaultValue,
  is12Hour = true,
  dataTestId,
  dataEcho,
  unselect,
  placeholder,
  buttonVariant = "secondary",
  className,
  minDate,
  disablePast = false,
  disabledDateRanges,
  disabledTimeChecker,
  side,
  avoidCollisions,
}) => {
  const [open, setOpen] = React.useState(false);
  const [internalDate, setInternalDate] = React.useState<Date | undefined>(
    defaultValue ?? new Date(),
  );
  const isControlled = value !== undefined;
  const date = isControlled ? (value ?? undefined) : internalDate;

  const scrollAnchor = date ?? new Date();

  const referenceDate = React.useMemo(() => {
    if (disablePast) return new Date();
    return minDate;
  }, [disablePast, minDate]);

  useEffect(() => {
    if (!open) return;
    const timeout = setTimeout(() => {
      for (const id of ["selected-hour", "selected-minute", "selected-ampm"]) {
        const element = document.getElementById(id);
        const viewport = element?.closest<HTMLElement>(
          "[data-slot=scroll-area-viewport]",
        );
        if (!element || !viewport) continue;
        const offset =
          element.getBoundingClientRect().top -
          viewport.getBoundingClientRect().top;
        viewport.scrollTo({
          top:
            viewport.scrollTop +
            offset -
            (viewport.clientHeight - element.offsetHeight) / 2,
          behavior: "smooth",
        });
      }
    }, 0);
    return () => clearTimeout(timeout);
  }, [open, date]);

  const commitDate = (nextDate: Date | undefined) => {
    if (!isControlled) {
      setInternalDate(nextDate);
    }
    onChange?.(nextDate);
  };

  const handleDateSelect = (selectedDate: Date | undefined) => {
    if (unselect && !selectedDate) return;
    if (selectedDate) {
      const newDate = new Date(selectedDate);
      const timeSource = date ?? new Date();
      newDate.setHours(timeSource.getHours());
      newDate.setMinutes(timeSource.getMinutes());
      commitDate(newDate);
    } else {
      commitDate(undefined);
    }
  };

  const handleTimeChange = (
    type: "hour" | "minute" | "ampm",
    value: string,
  ) => {
    const currentDate = date || new Date();
    const newDate = new Date(currentDate);

    if (type === "hour") {
      const hour = parseInt(value, 10);
      if (is12Hour) {
        const currentHours = newDate.getHours();
        const isPM = currentHours >= 12;
        if (isPM && hour !== 12) {
          newDate.setHours(hour + 12);
        } else if (!isPM && hour === 12) {
          newDate.setHours(0);
        } else {
          newDate.setHours(
            currentHours >= 12
              ? hour === 12
                ? 12
                : hour + 12
              : hour === 12
                ? 0
                : hour,
          );
        }
      } else {
        newDate.setHours(hour);
      }
    } else if (type === "minute") {
      newDate.setMinutes(parseInt(value, 10));
    } else if (type === "ampm") {
      const hours = newDate.getHours();
      if (value === "AM" && hours >= 12) {
        newDate.setHours(hours - 12);
      } else if (value === "PM" && hours < 12) {
        newDate.setHours(hours + 12);
      }
    }

    commitDate(newDate);
  };

  const isTimeDisabled = React.useCallback(
    (type: "hour" | "minute" | "ampm", value: string) => {
      if (disabledTimeChecker?.(type, value)) return true;

      const target = date ?? referenceDate;
      if (!referenceDate || !target) return false;
      if (!isSameDay(target, referenceDate)) return false;

      const currentH = referenceDate.getHours();
      const currentM = referenceDate.getMinutes();

      if (type === "ampm") {
        // Disable AM if current time is PM
        if (value === "AM" && currentH >= 12) return true;
        return false;
      }

      if (type === "hour") {
        const h = parseInt(value, 10);
        if (is12Hour) {
          const isSelectedPM = target.getHours() >= 12;
          // If we are selecting AM hours but it's already PM, AM column is irrelevant/disabled by AM/PM button usually,
          // but if AM/PM isn't changed yet, we should disable all AM hours if in PM.
          if (!isSelectedPM && currentH >= 12) return true;

          // Convert display hour to 24h for comparison
          let targetH = h;
          if (isSelectedPM) {
            if (h !== 12) targetH += 12;
          } else {
            if (h === 12) targetH = 0;
          }

          if (targetH < currentH) return true;
        } else {
          if (h < currentH) return true;
        }
        return false;
      }

      if (type === "minute") {
        const m = parseInt(value, 10);
        if (target.getHours() < currentH) return true;
        if (target.getHours() === currentH && m < currentM) return true;
        return false;
      }

      return false;
    },
    [date, referenceDate, is12Hour, disabledTimeChecker],
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <div className={cn("inline-flex items-center", className)}>
        <PopoverTrigger
          dataTestId={
            dataTestId ? `${dataTestId}-trigger` : "date-time-trigger"
          }
          dataEcho={dataEcho}
          asChild
        >
          <Button
            type="button"
            variant={buttonVariant}
            dataTestId={
              dataTestId ? `${dataTestId}-button` : "date-time-button"
            }
            className={cn(
              "group bg-card flex w-full items-center gap-2 rounded-full px-4 py-1 text-left text-sm font-normal shadow-xs outline-none hover:shadow-sm",
              !date && "text-muted-foreground",
            )}
          >
            <div className="relative flex items-center gap-2">
              <CalendarClock className="h-5 w-5" />
              <span
                data-testid={
                  dataTestId ? `${dataTestId}-label` : "date-time-label"
                }
              >
                {date ? (
                  <span>{format(date, "MM/dd/yyyy hh:mm aa")}</span>
                ) : (
                  <span
                    className={
                      placeholder ? "text-muted-foreground text-xs" : undefined
                    }
                  >
                    {placeholder ?? "MM/DD/YYYY hh:mm"}
                  </span>
                )}
              </span>
            </div>
          </Button>
        </PopoverTrigger>
      </div>

      <PopoverContent
        side={side}
        avoidCollisions={avoidCollisions}
        collisionPadding={8}
        className="bg-card border-border max-h-(--radix-popover-content-available-height) w-auto overflow-y-auto overscroll-contain rounded-2xl border p-0 shadow-lg"
      >
        <div className="items-stretch sm:flex">
          <div className="p-0">
            <CalendarPicker
              dataTestId={
                dataTestId ? `${dataTestId}-calendar` : "date-time-calendar"
              }
              mode="single"
              selected={date}
              onSelect={handleDateSelect}
              className="ring-none! border-none bg-transparent! p-2 shadow-none!"
              disabled={[
                ...(disablePast
                  ? [{ before: minDate ?? new Date() }]
                  : minDate
                    ? [{ before: minDate }]
                    : []),
                ...(disabledDateRanges ?? []),
              ]}
              initialFocus
            />
          </div>
          <div className="border-border h-48 border-t sm:relative sm:h-auto sm:w-52 sm:border-t-0">
            <div className="flex h-full gap-2 p-2 sm:absolute sm:inset-0 sm:pb-4">
              <ScrollArea
                className="h-full flex-1"
                onWheel={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col pr-2.5">
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((hour) => {
                    const isSelected =
                      date && (date.getHours() % 12 || 12) === hour;
                    return (
                      <Button
                        id={
                          scrollAnchor.getHours() % 12 === hour % 12
                            ? "selected-hour"
                            : undefined
                        }
                        dataTestId=""
                        key={hour}
                        variant="ghost"
                        className={cn(
                          "my-0.5 h-9 w-full shrink-0 rounded-md p-2",
                          "text-text-secondary hover:text-primary hover:bg-accent transition-colors dark:hover:text-white",
                          isSelected &&
                            "bg-primary! hover:bg-primary! text-white! hover:text-white!",
                        )}
                        disabled={isTimeDisabled("hour", hour.toString())}
                        onClick={() =>
                          handleTimeChange("hour", hour.toString())
                        }
                      >
                        {hour}
                      </Button>
                    );
                  })}
                </div>
              </ScrollArea>
              <ScrollArea
                className="h-full flex-1"
                onWheel={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col pr-2.5">
                  {Array.from({ length: 60 }, (_, i) => i + 0).map((minute) => {
                    const isSelected = date && date.getMinutes() === minute;
                    return (
                      <Button
                        id={
                          scrollAnchor.getMinutes() === minute
                            ? "selected-minute"
                            : undefined
                        }
                        dataTestId=""
                        key={minute}
                        variant="ghost"
                        className={cn(
                          "my-0.5 h-9 w-full shrink-0 rounded-md p-2",
                          "text-text-secondary hover:text-primary hover:bg-accent transition-colors dark:hover:text-white",
                          isSelected &&
                            "bg-primary! hover:bg-primary! text-white! hover:text-white!",
                        )}
                        disabled={isTimeDisabled("minute", minute.toString())}
                        onClick={() =>
                          handleTimeChange("minute", minute.toString())
                        }
                      >
                        {minute.toString().padStart(2, "0")}
                      </Button>
                    );
                  })}
                </div>
              </ScrollArea>
              <ScrollArea
                hideScrollbar
                className="h-full flex-1"
                onWheel={(e) => e.stopPropagation()}
              >
                <div className="flex flex-col">
                  {["AM", "PM"].map((ampm) => {
                    const isSelected =
                      date &&
                      ((ampm === "AM" && date.getHours() < 12) ||
                        (ampm === "PM" && date.getHours() >= 12));
                    return (
                      <Button
                        id={
                          (ampm === "PM") === scrollAnchor.getHours() >= 12
                            ? "selected-ampm"
                            : undefined
                        }
                        dataTestId=""
                        key={ampm}
                        variant="ghost"
                        className={cn(
                          "h-10 w-full shrink-0 rounded-md p-4",
                          "text-text-secondary hover:text-primary hover:bg-accent transition-colors dark:hover:text-white",
                          isSelected &&
                            "bg-primary! hover:bg-primary! text-white! hover:text-white!",
                        )}
                        disabled={isTimeDisabled("ampm", ampm)}
                        onClick={() => handleTimeChange("ampm", ampm)}
                      >
                        {ampm}
                      </Button>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export { DateTimePicker };
