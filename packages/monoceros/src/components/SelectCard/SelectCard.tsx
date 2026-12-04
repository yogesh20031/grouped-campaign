import type { LucideIcon } from "lucide-react";
import React from "react";
import { cn } from "../../index";
import { type VariantProps } from "class-variance-authority";
import { CheckCircle2 } from "lucide-react";

import { Card } from "../Card";
import { Checkbox } from "../Checkbox";
import {
  selectCardEmphasisVariants,
  selectCardTextVariants,
  selectCardVariants,
} from "./selectCardVariants";

export interface SelectCardProps {
  title: string;
  description?: string;
  icon?: LucideIcon;
  iconNode?: React.ReactNode;
  variant?: VariantProps<typeof selectCardVariants>["variant"];
  emphasis?: VariantProps<typeof selectCardEmphasisVariants>["emphasis"];
  /** `sm` tightens padding, icon and gaps for dense pickers. */
  size?: "default" | "sm";
  selected?: boolean;
  onSelect?: () => void;
  className?: string;
  dataTestId?: string;
  dataEcho?: string;
  showCheckbox?: boolean;
  checkbox?: React.ComponentType<any>;
  showCheckIcon?: boolean;
  checkIcon?: LucideIcon;
}

const SelectCard: React.FC<SelectCardProps> = ({
  title,
  description,
  icon: Icon,
  iconNode,
  variant = "default",
  emphasis = "default",
  size = "default",
  selected = false,
  onSelect,
  className,
  dataTestId,
  dataEcho,
  showCheckbox = false,
  checkbox: CheckboxComp,
  showCheckIcon = false,
  checkIcon: CheckIcon,
}) => {
  const CustomIcons = CheckIcon as LucideIcon;
  const resolvedVariant = variant;
  const isSelectedIcon = selected;
  const isSmall = size === "sm";
  const textClassName = cn(
    selectCardTextVariants({ variant: resolvedVariant }),
    selected && "text-foreground dark:text-white",
  );

  return (
    <Card
      onClick={onSelect}
      className={cn(
        "group relative overflow-hidden border-transparent px-4 py-6 transition-all duration-300 hover:scale-[1.02]",
        selectCardVariants({
          variant: resolvedVariant,
        }),
        selected ? "scale-[1.03] shadow-md" : "",
        isSmall && "py-3",
        className,
      )}
      data-testid={dataTestId}
      data-echo={dataEcho}
    >
      <div className="flex w-full flex-col gap-3">
        {showCheckbox && (
          <div
            className="pointer-events-auto my-auto"
            onClick={(e) => {
              e.stopPropagation();
            }}
            data-testid={dataTestId ? `${dataTestId}-checkbox` : undefined}
          >
            {CheckboxComp ? (
              <CheckboxComp checked={selected} onChange={onSelect} />
            ) : (
              <Checkbox
                dataTestId="checkbox"
                checked={selected}
                onCheckedChange={onSelect}
              />
            )}
          </div>
        )}

        <div
          className={cn(
            "flex w-full flex-col items-start",
            isSmall ? "gap-2" : "gap-3",
          )}
        >
          <div className="flex w-full items-start justify-between">
            {iconNode ? (
              <div className="flex size-9 items-center justify-center">
                {iconNode}
              </div>
            ) : Icon ? (
              <div
                className={cn(
                  "rounded-xl transition-colors duration-300",
                  isSmall ? "p-1.5" : "p-2",
                  isSelectedIcon
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-primary/10 text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-sm",
                )}
              >
                <Icon
                  className={cn(
                    "transition-colors duration-300",
                    isSmall ? "size-3.5" : "size-4",
                    isSelectedIcon
                      ? "text-white"
                      : "text-gray-700 group-hover:text-white dark:text-white",
                  )}
                />
              </div>
            ) : (
              <div />
            )}

            {showCheckIcon && selected ? (
              <div
                data-testid={dataTestId ? `${dataTestId}-checkicon` : undefined}
                className="pointer-events-none flex items-center"
              >
                {CheckIcon ? (
                  <CustomIcons
                    className={cn(
                      "text-primary",
                      isSmall ? "size-5" : "size-6",
                    )}
                  />
                ) : (
                  <CheckCircle2
                    className={cn(
                      "text-primary",
                      isSmall ? "size-5" : "size-6",
                    )}
                  />
                )}
              </div>
            ) : null}
          </div>

          <div
            className={cn(
              "flex w-full flex-col items-start space-y-1.5",
              !isSmall && "pt-1",
            )}
          >
            <span
              className={cn(
                textClassName,
                selectCardEmphasisVariants({ emphasis, part: "title" }),
              )}
            >
              {title}
            </span>
            {description ? (
              <p
                className={cn(
                  "w-full text-left text-[0.815rem] font-normal",
                  textClassName,
                  selectCardEmphasisVariants({ emphasis, part: "description" }),
                )}
              >
                {description}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </Card>
  );
};

export { SelectCard };
