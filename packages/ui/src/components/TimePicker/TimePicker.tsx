"use client";

import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import { Clock, X } from "lucide-react";

import { cn } from "../../lib/utils";
import { Button } from "../Button";
import { Card, CardContent } from "../Card";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover";
import { AnalogClock } from "./component/AnalogClock";
import { ScrollPicker } from "./component/Scrollpicker";
import {
  baseMinutes,
  baseSeconds,
  formatTime,
  getBaseHours,
  getCurrentTimeValues,
  makeWheel,
  parseTimeValue,
  periods,
} from "./util";

interface TimePickerProps {
  onChange?: (time: string | null) => void;
  is12Hour?: boolean;
  dataTestId?: string;
  variant?: "popover" | "inline" | "analog" | "scifi";
  showTimeLabel?: boolean;
  className?: string;
  disabled?: boolean;
  value?: string | null;
  id?: string;
  onValueChange?: (time: string | null) => void;
  changeValue?: (time: string | null) => void;
  minTime?: Date | null;
  date?: Date | null;
  scrollAreaClassName?: string;
}

const TimePicker: React.FC<TimePickerProps> = ({
  onChange,
  is12Hour = false,
  dataTestId,
  variant = "popover",
  showTimeLabel = true,
  className,
  disabled = false,
  value = null,
  onValueChange,
  changeValue,
  id,
  minTime = null,
  date = null,
  scrollAreaClassName,
}) => {
  const initialTime = parseTimeValue(value, is12Hour);
  const currentTimeValues = getCurrentTimeValues(is12Hour);

  const [timeState, setTimeState] = useState({
    hour: initialTime?.hour ?? currentTimeValues.hourStr,
    minuteState: initialTime?.minute ?? currentTimeValues.minute,
    secondState: initialTime?.second ?? currentTimeValues.second,
    periodState: initialTime?.period ?? currentTimeValues.period,
  });

  const { hour, minuteState, secondState, periodState } = timeState;

  const [open, setOpen] = useState(false);
  const [confirmedTime, setConfirmedTime] = useState<string | null>(
    value ?? null,
  );

  const baseHours = getBaseHours(is12Hour);
  const hours = makeWheel(baseHours, hour);
  const minutes = makeWheel(baseMinutes, minuteState);
  const seconds = makeWheel(baseSeconds, secondState);

  const emitInlineChange = React.useCallback(
    (nextState: typeof timeState) => {
      if (variant !== "inline" && variant !== "analog") return;
      const time = formatTime(
        nextState.hour,
        nextState.minuteState,
        nextState.secondState,
        nextState.periodState,
        is12Hour,
      );
      onChange?.(time);
      onValueChange?.(time);
      changeValue?.(time);
    },
    [variant, is12Hour, onChange, onValueChange, changeValue],
  );

  const setTimeStateWithEmit = React.useCallback(
    (
      updater:
        typeof timeState | ((prev: typeof timeState) => typeof timeState),
    ) => {
      setTimeState((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        emitInlineChange(next);
        return next;
      });
    },
    [emitInlineChange],
  );

  useEffect(() => {
    emitInlineChange(timeState);
    // We only want to emit once on mount to preserve previous behavior.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleConfirm = () => {
    const time = formatTime(
      hour,
      minuteState,
      secondState,
      periodState,
      is12Hour,
    );
    setConfirmedTime(time);
    onChange?.(time);
    onValueChange?.(time);
    if (changeValue) changeValue(time);
    setOpen(false);
  };

  const handleHourChange = (newHour: string) => {
    setTimeStateWithEmit((prev) => ({ ...prev, hour: newHour }));
  };

  const currentTime = formatTime(
    hour,
    minuteState,
    secondState,
    periodState,
    is12Hour,
  );

  const displayTime = (() => {
    if (!confirmedTime) return "Select Time";
    const parsed = parseTimeValue(confirmedTime, is12Hour);
    if (parsed) {
      return formatTime(
        parsed.hour,
        parsed.minute,
        parsed.second,
        parsed.period,
        is12Hour,
      );
    }
    return confirmedTime;
  })();

  const TimePickerContent = () => (
    <div>
      {variant === "inline" && showTimeLabel && (
        <div className="mt-0 text-center">
          <div className="text-primary-900 text-base font-semibold dark:text-white">
            {currentTime}
          </div>
        </div>
      )}
      <div
        className={cn(
          "grid gap-2",
          showTimeLabel ? "mt-5" : "mt-0",
          is12Hour ? "grid-cols-4" : "grid-cols-3",
        )}
      >
        <ScrollPicker
          items={hours}
          value={hour}
          onValueChange={handleHourChange}
          label="Hour"
          variant={variant}
          dataTestId={dataTestId}
          className={scrollAreaClassName}
          isItemDisabled={(h) => {
            if (!minTime) return false;
            if (date) {
              const d = dayjs(date).startOf("day");
              const m = dayjs(minTime).startOf("day");
              if (d.isAfter(m)) return false;
              if (d.isBefore(m)) return true;
            }

            let hNum = parseInt(h);
            const minHour = minTime.getHours();
            if (is12Hour) {
              const currentPeriod = periodState;
              if (currentPeriod === "PM" && hNum !== 12) hNum += 12;
              if (currentPeriod === "AM" && hNum === 12) hNum = 0;
            }
            return hNum < minHour;
          }}
        />
        <ScrollPicker
          items={minutes}
          value={minuteState}
          onValueChange={(val) =>
            setTimeStateWithEmit((prev) => ({ ...prev, minuteState: val }))
          }
          label="Min"
          variant={variant}
          dataTestId={dataTestId}
          className={scrollAreaClassName}
          isItemDisabled={(m) => {
            if (!minTime) return false;

            if (date) {
              const d = dayjs(date).startOf("day");
              const mDay = dayjs(minTime).startOf("day");
              if (d.isAfter(mDay)) return false;
              if (d.isBefore(mDay)) return true;
            }

            let hNum = parseInt(hour);
            if (is12Hour) {
              if (periodState === "PM" && hNum !== 12) hNum += 12;
              if (periodState === "AM" && hNum === 12) hNum = 0;
            }
            if (hNum > minTime.getHours()) return false;
            if (hNum < minTime.getHours()) return true;
            return parseInt(m) < minTime.getMinutes();
          }}
        />
        <ScrollPicker
          items={seconds}
          value={secondState}
          onValueChange={(val) =>
            setTimeStateWithEmit((prev) => ({ ...prev, secondState: val }))
          }
          label="Sec"
          variant={variant}
          dataTestId={dataTestId}
          className={scrollAreaClassName}
          isItemDisabled={(s) => {
            if (!minTime) return false;

            if (date) {
              const d = dayjs(date).startOf("day");
              const mDay = dayjs(minTime).startOf("day");
              if (d.isAfter(mDay)) return false;
              if (d.isBefore(mDay)) return true;
            }

            let hNum = parseInt(hour);
            if (is12Hour) {
              if (periodState === "PM" && hNum !== 12) hNum += 12;
              if (periodState === "AM" && hNum === 12) hNum = 0;
            }
            if (hNum > minTime.getHours()) return false;
            if (hNum < minTime.getHours()) return true;
            if (parseInt(minuteState) > minTime.getMinutes()) return false;
            if (parseInt(minuteState) < minTime.getMinutes()) return true;
            return parseInt(s) <= minTime.getSeconds();
          }}
        />
        {is12Hour && (
          <div className="flex flex-col">
            <div className="flex h-48 cursor-pointer flex-col gap-2 py-6">
              {periods.map((p) => {
                const isDisabled =
                  minTime &&
                  (() => {
                    if (date) {
                      const d = dayjs(date).startOf("day");
                      const m = dayjs(minTime).startOf("day");
                      if (d.isAfter(m)) return false;
                      if (d.isBefore(m)) return true;
                    }
                    return p === "AM" && minTime.getHours() >= 12;
                  })();
                return (
                  <span
                    key={p}
                    onClick={() =>
                      !isDisabled &&
                      setTimeStateWithEmit((prev) => ({
                        ...prev,
                        periodState: p,
                      }))
                    }
                    className={cn(
                      "text-sm font-semibold transition-all",
                      p === periodState
                        ? "text-primary-900 scale-100 transform font-semibold dark:text-white"
                        : "text-muted-foreground hover:text-primary-900 hover:bg-secondary hover:rounded-md hover:font-semibold dark:hover:text-white",
                      isDisabled &&
                        "pointer-events-none cursor-not-allowed opacity-20",
                    )}
                  >
                    {p}
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>
      {variant === "popover" && (
        <div className="mt-5 flex justify-end">
          <Button
            variant="default"
            className="text-sm"
            dataTestId="time-picker-ok"
            onClick={handleConfirm}
          >
            OK
          </Button>
        </div>
      )}
    </div>
  );

  if (variant === "inline") {
    return (
      <div
        id={id}
        className={cn(
          "flex items-center justify-center",
          disabled && "pointer-events-none cursor-not-allowed opacity-50",
        )}
      >
        <Card className={cn("h-full w-48 p-2 py-0 shadow-lg", className)}>
          <CardContent className="overflow-hidden p-[0.1rem] py-0">
            <TimePickerContent />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (variant === "analog") {
    return (
      <div
        id={id}
        className={cn(
          "flex items-center justify-center",
          disabled && "pointer-events-none opacity-50",
        )}
      >
        <Card className={cn("h-full w-120 p-0 shadow-lg", className)}>
          <CardContent className="p-0">
            <AnalogClock
              is12Hour={is12Hour}
              showTimeLabel={showTimeLabel}
              setTimeState={setTimeStateWithEmit}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div id={id} className="w-full">
      <Popover open={open} onOpenChange={setOpen}>
        <div className="flex items-center justify-center">
          <PopoverTrigger dataTestId="time-picker" asChild>
            <Button
              type="button"
              dataTestId="time-picker"
              variant="secondary"
              disabled={disabled}
              className={cn(
                "group bg-background border-border flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-1 text-base shadow-xs outline-none hover:shadow-sm",
              )}
            >
              <div className="relative flex items-center gap-2">
                <Clock className="text-primary-900 h-5 w-5" />
                <span className="text-sm">{displayTime}</span>
                {confirmedTime && !disabled && (
                  <span
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      setConfirmedTime(null);
                      const resetValues = getCurrentTimeValues(is12Hour);
                      setTimeStateWithEmit({
                        hour: resetValues.hourStr,
                        minuteState: resetValues.minute,
                        secondState: resetValues.second,
                        periodState: resetValues.period,
                      });
                      onChange?.(null);
                      onValueChange?.(null);
                      if (changeValue) changeValue(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        event.stopPropagation();
                        event.currentTarget.click();
                      }
                    }}
                    className="pointer-events-none ml-2 flex h-4 w-4 items-center justify-center opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100"
                    aria-label="clear time"
                    data-testid={dataTestId ? `${dataTestId}-clear` : undefined}
                  >
                    <X className="h-4 w-4" />
                  </span>
                )}
              </div>
            </Button>
          </PopoverTrigger>
        </div>
        <PopoverContent
          className="w-full shadow-lg"
          onWheel={(e) => e.stopPropagation()}
        >
          <TimePickerContent />
        </PopoverContent>
      </Popover>
    </div>
  );
};

export { TimePicker };
