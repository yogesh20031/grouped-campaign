import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import { Button, buttonVariants } from "../Button";
import { cn } from "../../lib/utils";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
} from "lucide-react";
import {
  DayButton,
  DayPicker,
  DayPickerProps,
  getDefaultClassNames,
} from "react-day-picker";

import { calendarQuickSelectOptions } from "./constants";

type CalendarPickerProps = WithTestId<
  DayPickerProps & {
    buttonVariant?: React.ComponentProps<typeof Button>["variant"];
    showQuickSelect?: boolean;
    quickSelectOptions?: {
      label: string;
      value: { from: Date; to: Date };
    }[];
  }
>;

function CalendarPicker({
  className,
  classNames,
  showOutsideDays = true,
  captionLayout = "label",
  buttonVariant = "ghost",
  dataTestId,
  mode = "single",
  ...props
}: CalendarPickerProps) {
  const defaultClassNames = getDefaultClassNames();
  const [month, setMonth] = React.useState<Date>(() => {
    // @ts-expect-error Type Discriminated Union
    const selected = props.selected;
    if (!selected) return new Date();
    if (mode === "single" && selected instanceof Date) return selected;
    if (mode === "multiple" && Array.isArray(selected) && selected.length > 0)
      return selected[0];
    if (mode === "range" && selected?.from instanceof Date)
      return selected.from;
    return new Date();
  });

  React.useEffect(() => {
    // @ts-expect-error Type Discriminated Union
    const selected = props.selected;
    if (!selected) return;
    let newMonth: Date | undefined;
    if (mode === "single" && selected instanceof Date) newMonth = selected;
    if (mode === "multiple" && Array.isArray(selected) && selected.length > 0)
      newMonth = selected[0];
    if (mode === "range" && selected?.from instanceof Date)
      newMonth = selected.from;
    if (newMonth) setMonth(newMonth);
    // @ts-expect-error Type Discriminated Union
  }, [props.selected, mode]);

  const handleQuickSelect = React.useCallback(
    (option: { label: string; value: { from: Date; to: Date } }) => {
      if (mode === "range") {
        // @ts-expect-error Type Discriminated Union
        props.onSelect?.(option.value);
      }
    },
    [mode, props],
  );

  return (
    <DayPicker
      {...props}
      mode={mode}
      // @ts-expect-error Type Discriminated Union needs conditional operator and the component is long so avoiding it
      onSelect={(...args) => {
        // @ts-expect-error Type Discriminated Union needs conditional operator and the component is long so avoiding it
        props?.onSelect?.(...args);
      }}
      // @ts-expect-error Type Discriminated Union needs conditional operator and the component is long so avoiding it
      selected={props.selected}
      month={month}
      onMonthChange={setMonth}
      data-testid={dataTestId}
      data-echo={props.dataEcho}
      showOutsideDays={showOutsideDays}
      className={cn(
        "overflow-hidden shadow-md",
        "bg-card group/calendar rounded-2xl p-3 [--cell-size:--spacing(8)] in-data-[slot=card-content]:bg-transparent in-data-[slot=popover-content]:bg-transparent",
        "border-border border",
        String.raw`rtl:**:[.rdp-button\_next>svg]:rotate-180`,
        String.raw`rtl:**:[.rdp-button\_previous>svg]:rotate-180`,
        className,
      )}
      captionLayout={captionLayout}
      formatters={{
        formatMonthDropdown: (date) =>
          date.toLocaleString("default", { month: "short" }),
        ...props.formatters,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn(
          "relative flex flex-col gap-4 md:flex-row",
          defaultClassNames.months,
        ),
        month: cn("flex w-full flex-col gap-4", defaultClassNames.month),
        nav: cn(
          "absolute inset-x-0 top-0 flex w-full items-center justify-between gap-1",
          defaultClassNames.nav,
        ),
        button_previous: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) rounded-full p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_previous,
        ),
        button_next: cn(
          buttonVariants({ variant: buttonVariant }),
          "size-(--cell-size) rounded-full p-0 select-none aria-disabled:opacity-50",
          defaultClassNames.button_next,
        ),
        month_caption: cn(
          "flex h-(--cell-size) w-full items-center justify-center px-(--cell-size)",
          defaultClassNames.month_caption,
        ),
        dropdowns: cn(
          "flex h-(--cell-size) w-full items-center justify-center gap-1.5 text-sm font-medium",
          defaultClassNames.dropdowns,
        ),
        dropdown_root: cn(
          "has-focus:border-ring border-input has-focus:ring-ring/50 relative rounded-md border shadow-xs has-focus:ring-[3px]",
          defaultClassNames.dropdown_root,
        ),
        dropdown: cn(
          "bg-popover absolute inset-0 opacity-0",
          defaultClassNames.dropdown,
        ),
        caption_label: cn(
          "font-medium select-none",
          captionLayout === "label"
            ? "text-sm"
            : "[&>svg]:text-muted-foreground flex h-8 items-center gap-1 rounded-md pr-1 pl-2 text-sm [&>svg]:size-3.5",
          defaultClassNames.caption_label,
        ),
        table: "w-full border-collapse",
        weekdays: cn("flex", defaultClassNames.weekdays),
        weekday: cn(
          "text-accent-foreground flex-1 rounded-md text-[0.8rem] font-normal select-none dark:text-white",
          defaultClassNames.weekday,
        ),
        week: cn("mt-2 flex w-full", defaultClassNames.week),
        week_number_header: cn(
          "w-(--cell-size) select-none",
          defaultClassNames.week_number_header,
        ),
        week_number: cn(
          "text-muted-foreground text-[0.8rem] select-none",
          defaultClassNames.week_number,
        ),
        day: cn(
          "group/day relative aspect-square h-full w-full p-0 text-center select-none [&:first-child[data-selected=true]_button]:rounded-full [&:last-child[data-selected=true]_button]:rounded-full",
          defaultClassNames.day,
        ),
        range_start: cn(
          "bg-primary rounded-l-full",
          defaultClassNames.range_start,
        ),
        range_middle: cn(
          "bg-accent rounded-none",
          // first in range
          "[&:first-child]:rounded-l-md",
          // last in range
          "[&:last-child]:rounded-r-md",
          defaultClassNames.range_middle,
        ),
        range_end: cn("bg-primary rounded-r-full", defaultClassNames.range_end),
        today: cn(defaultClassNames.today),
        outside: cn(
          "text-muted-foreground aria-selected:text-black",
          defaultClassNames.outside,
        ),
        disabled: cn(
          "text-muted-foreground opacity-50",
          defaultClassNames.disabled,
        ),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      components={{
        // Root: ({ className, rootRef, ...props }) => {
        //   return (
        //     <div
        //       data-slot="calendar-picker"
        //       ref={rootRef}
        //       className={cn(className)}
        //       {...props}
        //     ></div>
        //   );
        // },
        Root: ({ className, rootRef, children, ...rest }) => (
          <div
            ref={rootRef}
            data-slot="calendar-picker"
            className={cn("flex gap-2", className)}
            {...rest}
          >
            {(props?.showQuickSelect || props?.quickSelectOptions?.length) &&
              mode === "range" && (
                <CalendarPresets
                  options={
                    props?.quickSelectOptions ?? calendarQuickSelectOptions
                  }
                  // @ts-expect-error Type Discriminated Union
                  selectedValue={props?.selected}
                  onSelect={handleQuickSelect}
                  buttonVariant={buttonVariant}
                />
              )}
            {/* CALENDAR BODY */}
            <div className="flex flex-col">{children}</div>
          </div>
        ),
        Chevron: ({ className, orientation, ...props }) => {
          if (orientation === "left") {
            return (
              <ChevronLeftIcon className={cn("size-4", className)} {...props} />
            );
          }

          if (orientation === "right") {
            return (
              <ChevronRightIcon
                className={cn("size-4", className)}
                {...props}
              />
            );
          }

          return (
            <ChevronDownIcon className={cn("size-4", className)} {...props} />
          );
        },
        DayButton: CalendarPickerDayButton,
        WeekNumber: ({ children, ...props }) => {
          return (
            <td {...props}>
              <div className="flex size-(--cell-size) items-center justify-center text-center">
                {children}
              </div>
            </td>
          );
        },
        ...props.components,
      }}
      {...props}
    />
  );
}

function CalendarPickerDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <Button
      dataTestId="calendar-picker-day-button"
      ref={ref}
      variant="ghost"
      size="icon"
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn(
        "rounded-sm!",
        "data-[selected-single=true]:bg-primary!",
        "data-[selected-single=true]:text-white!",
        "data-[range-start=true]:bg-primary!",
        "data-[range-start=true]:text-white",
        "data-[range-middle=true]:text-accent-foreground",
        "data-[range-end=true]:bg-primary",
        "data-[range-end=true]:text-white",
        "text-text-secondary hover:text-primary dark:hover:text-white",
        "hover:bg-accent",
        defaultClassNames.day,
        className,
      )}
      {...props}
    />
  );
}

function CalendarPresets({
  options,
  selectedValue,
  onSelect,
}: {
  options: { label: string; value: { from: Date; to: Date } }[];
  selectedValue?: { from: Date; to: Date };
  onSelect?: (value: {
    label: string;
    value: { from: Date; to: Date };
  }) => void;
  buttonVariant?: React.ComponentProps<typeof Button>["variant"];
}) {
  return (
    <div className="flex flex-col flex-wrap gap-2 pt-1">
      {options?.map((option, index) => {
        const isSelected =
          selectedValue?.from?.toLocaleDateString() ===
            option.value.from.toLocaleDateString() &&
          selectedValue?.to?.toLocaleDateString() ===
            option.value.to.toLocaleDateString();
        return (
          <Button
            className={cn(
              isSelected
                ? "bg-primary! text-white shadow-[inset_0_0_4px_rgba(0,0,0,0.20)]"
                : "",
              "cursor-pointer",
            )}
            dataTestId="quick-select-calendar-button"
            key={index}
            size="sm"
            variant={"ghost"}
            onClick={() => onSelect?.(option)}
          >
            {option.label}
          </Button>
        );
      })}
    </div>
  );
}

export { CalendarPicker };
