import { DateUtils } from "@/merope/utils/date-utils";
import {
  Button,
  CalendarPicker,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@gc/ui";
import dayjs from "dayjs";
import { CalendarIcon } from "lucide-react";

interface EndDateFieldProps {
  value: string | null | undefined;
  onChange: (date: string) => void;
}

export const EndDateField = ({ value, onChange }: EndDateFieldProps) => {
  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    if (DateUtils.isPastDate(date) || DateUtils.isToday(date)) return;
    onChange(dayjs(date).format("YYYY-MM-DD"));
  };

  return (
    <div>
      <Popover>
        <PopoverTrigger
          asChild
          dataTestId="campaign-end-date-trigger"
          data-echo="campaign-end-date-trigger"
        >
          <Button
            id="campaign-end-date"
            variant="outline"
            className="bg-card border-border w-full justify-start rounded-2xl border text-left font-normal shadow-xs"
            dataTestId="campaign-end-date-input"
            data-echo="campaign-end-date-input"
          >
            <span>
              {value ? dayjs(value).format("MMM DD, YYYY") : "Select a date"}
            </span>
            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="bg-card border-border w-auto rounded-4xl border p-0"
          align="start"
        >
          <CalendarPicker
            mode="single"
            selected={value ? new Date(value) : undefined}
            onSelect={handleDateSelect}
            disabled={(date) =>
              DateUtils.isPastDate(date) || DateUtils.isToday(date)
            }
            className="border-none shadow-none"
            dataTestId="campaign-end-date-calendar"
            data-echo="campaign-end-date-calendar"
          />
        </PopoverContent>
      </Popover>
    </div>
  );
};
