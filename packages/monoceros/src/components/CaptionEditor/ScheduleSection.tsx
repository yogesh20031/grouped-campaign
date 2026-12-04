import {
  getBrowserTimezone,
  isoToWallClockInTimezone,
  wallClockInTimezoneToIso,
} from "../../lib/timezone-utils";
import { cn } from "../../lib/utils";
import { Clock } from "lucide-react";
import { motion } from "motion/react";

import type { FieldKey, PlatformId } from "../videoShare/validation";
import { DateTimePicker } from "../DateTimePicker";
import { Label } from "../Label";
import { RadioGroup, RadioGroupItem } from "../Radio";
import { TimezonePicker } from "../TimezonePicker";
import { useFieldError, useFieldRef } from "../videoShare/validation";

export type ScheduleType = "immediate" | "scheduled";
export type ScheduleMode = "share" | "request-creator";

export interface ScheduleSectionProps {
  scheduleType: ScheduleType;
  scheduledDateTime: string | null;
  timezone?: string;
  onTimezoneChange?: (value: string) => void;
  onScheduleTypeChange: (value: ScheduleType) => void;
  onScheduledDateTimeChange: (value: string | null) => void;
  mode?: ScheduleMode;
  idPrefix?: string;
  platformId?: PlatformId;
}

export function ScheduleSection({
  scheduleType,
  scheduledDateTime,
  timezone,
  onTimezoneChange,
  onScheduleTypeChange,
  onScheduledDateTimeChange,
  mode = "share",
  idPrefix = "schedule",
  platformId,
}: ScheduleSectionProps) {
  const dateTimeKey: FieldKey = platformId
    ? (`schedule.${platformId}.dateTime` as FieldKey)
    : ("schedule._.dateTime" as FieldKey);
  const dateTimeRef = useFieldRef(dateTimeKey);
  const dateTimeError = useFieldError(dateTimeKey);
  const isRequestCreator = mode === "request-creator";
  const selectedTimezone = timezone || getBrowserTimezone();
  const pickerValue = scheduledDateTime
    ? isoToWallClockInTimezone(scheduledDateTime, selectedTimezone)
    : null;

  const handleTimezoneChange = (nextTimezone: string) => {
    if (!nextTimezone) return;
    onTimezoneChange?.(nextTimezone);
    if (pickerValue) {
      onScheduledDateTimeChange(
        wallClockInTimezoneToIso(pickerValue, nextTimezone),
      );
    }
  };

  const immediateDescription = isRequestCreator
    ? "Content goes live on creator's account after approval"
    : "Content goes live on your account after you approve it";

  const scheduledDescription = isRequestCreator
    ? "Set a specific date and time for creator to post approved content"
    : "Set a specific date and time for posting approved content";

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="flex items-center gap-1 pb-2 text-sm font-medium">
          <Clock size={16} /> Schedule and timing
        </Label>
        <RadioGroup
          dataTestId="schedule-type-radio-group"
          name={`${idPrefix}-${mode}-schedule-type`}
          value={scheduleType}
          onValueChange={(value) => onScheduleTypeChange(value as ScheduleType)}
          className="space-y-3"
        >
          <div className="flex items-start gap-2">
            <RadioGroupItem
              dataTestId="schedule-immediate-radio"
              value="immediate"
              id={`${idPrefix}-${mode}-schedule-immediate`}
            />
            <div className="flex-1 space-y-1">
              <Label
                htmlFor={`${idPrefix}-${mode}-schedule-immediate`}
                className="cursor-pointer text-sm font-normal"
              >
                Share immediately
              </Label>
              <p className="text-muted-foreground text-xs">
                {immediateDescription}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <RadioGroupItem
              dataTestId="schedule-scheduled-radio"
              value="scheduled"
              id={`${idPrefix}-${mode}-schedule-scheduled`}
            />
            <div className="flex-1 space-y-1">
              <Label
                htmlFor={`${idPrefix}-${mode}-schedule-scheduled`}
                className="cursor-pointer text-sm font-normal"
              >
                Schedule
              </Label>
              <p className="text-muted-foreground text-xs">
                {scheduledDescription}
              </p>
            </div>
          </div>
        </RadioGroup>
      </div>

      {scheduleType === "scheduled" && (
        <motion.div
          key="schedule-picker"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div
            ref={dateTimeRef}
            aria-invalid={dateTimeError.invalid || undefined}
            className={cn(
              "scroll-mt-4 rounded-3xl",
              dateTimeError.invalid && "ring-destructive ring-2",
            )}
          >
            <DateTimePicker
              dataTestId={`${idPrefix}-schedule-datetime`}
              minDate={isoToWallClockInTimezone(
                new Date().toISOString(),
                selectedTimezone,
              )}
              value={pickerValue}
              onChange={(date) =>
                onScheduledDateTimeChange(
                  date
                    ? wallClockInTimezoneToIso(date, selectedTimezone)
                    : null,
                )
              }
              placeholder="Pick a date and time"
              className="w-full"
            />
          </div>
          {dateTimeError.message && (
            <p className="text-destructive mt-1 text-xs">
              {dateTimeError.message}
            </p>
          )}
          <div className="mt-4 space-y-2">
            <div className="space-y-1">
              <Label className="block text-sm font-medium">Timezone</Label>
              <p className="text-muted-foreground text-xs">
                {isRequestCreator
                  ? "The creator posts at the scheduled date and time in this timezone"
                  : "Content posts at the scheduled date and time in this timezone"}
              </p>
            </div>
            <TimezonePicker
              value={selectedTimezone}
              onValueChange={handleTimezoneChange}
            />
          </div>
        </motion.div>
      )}
    </div>
  );
}
