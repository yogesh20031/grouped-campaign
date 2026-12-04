import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import {
  createContext,
  useCallback,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";
import { cn } from "../../lib/utils";
import {
  ArrowDown01Icon,
  ArrowUp01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";

import { selectTriggerVariants } from "./selectVariants";

function SelectGroup({
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.Group>>) {
  return (
    <SelectPrimitive.Group
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select-group"
      {...props}
    />
  );
}

function SelectValue({
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.Value>>) {
  return (
    <SelectPrimitive.Value
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select-value"
      {...props}
    />
  );
}

const SelectNameContext = createContext<string | undefined>(undefined);

interface HoverContextValue {
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}
const SelectHoverContext = createContext<HoverContextValue>({
  hoveredId: null,
  setHoveredId: () => {},
});

const ANIMATION_CONFIG = {
  type: "spring",
  stiffness: 500,
  damping: 30,
} as const;

const HoverBackground: React.FC = () => (
  <motion.div
    layoutId="select-hover"
    className="bg-accent absolute inset-0 rounded-sm"
    initial={false}
    transition={ANIMATION_CONFIG}
  />
);

function Select({
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.Root>>) {
  return (
    <SelectPrimitive.Root
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select"
      {...props}
    >
      <SelectNameContext.Provider value={props.name}>
        {props.children}
      </SelectNameContext.Provider>
    </SelectPrimitive.Root>
  );
}

function SelectTrigger({
  className,
  size = "default",
  variant = "default",
  children,
  dataTestId,
  dataEcho,
  transparent = false,
  ...props
}: WithTestId<
  React.ComponentProps<typeof SelectPrimitive.Trigger> &
    VariantProps<typeof selectTriggerVariants>
>) {
  const contextName = useContext(SelectNameContext);
  const name = props.name ?? contextName;

  const internalRef = useCallback(
    (node: HTMLButtonElement | null) => {
      if (node && name) {
        node.setAttribute("name", name);
      }
    },
    [name],
  );

  return (
    <SelectPrimitive.Trigger
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select-trigger"
      data-size={size}
      data-variant={variant}
      className={cn(
        selectTriggerVariants({ size, transparent, variant }),
        className,
      )}
      {...props}
      ref={(node) => {
        internalRef(node);
        if (props.ref) {
          if (typeof props.ref === "function") {
            props.ref(node);
          } else {
            (
              props.ref as React.MutableRefObject<HTMLButtonElement | null>
            ).current = node;
          }
        }
      }}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <HugeiconsIcon
          icon={ArrowDown01Icon}
          className="text-text-secondary size-4.5 opacity-70"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,
  position = "popper",
  align = "center",
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.Content>>) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const contextValue = useMemo(
    () => ({ hoveredId, setHoveredId }),
    [hoveredId],
  );
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-testid={dataTestId}
        data-echo={dataEcho}
        data-slot="select-content"
        className={cn(
          "text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 bg-card relative z-50 max-h-(--radix-select-content-available-height) min-w-32 origin-(--radix-select-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border shadow-lg",
          position === "popper" &&
            "data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1",
          className,
        )}
        position={position}
        align={align}
        {...props}
      >
        <SelectHoverContext.Provider value={contextValue}>
          <SelectScrollUpButton dataTestId="select-scroll-up-button" />
          <SelectPrimitive.Viewport
            className={cn(
              "p-1",
              position === "popper" &&
                "w-full min-w-(--radix-select-trigger-width) scroll-my-1",
            )}
          >
            {children}
          </SelectPrimitive.Viewport>
          <SelectScrollDownButton dataTestId="select-scroll-down-button" />
        </SelectHoverContext.Provider>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

function SelectLabel({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.Label>>) {
  return (
    <SelectPrimitive.Label
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select-label"
      className={cn("text-muted-foreground px-2 py-1.5 text-xs", className)}
      {...props}
    />
  );
}

function useSelectHover() {
  const context = useContext(SelectHoverContext);
  const itemId = useId();
  const isHovered = context.hoveredId === itemId;
  const handlers = useMemo(
    () => ({
      onMouseEnter: () => context.setHoveredId(itemId),
      onMouseLeave: () => context.setHoveredId(null),
      onFocus: () => context.setHoveredId(itemId),
    }),
    [context, itemId],
  );
  return { isHovered, handlers };
}

function SelectItem({
  className,
  children,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.Item>>) {
  const { isHovered, handlers } = useSelectHover();
  return (
    <SelectPrimitive.Item
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className,
      )}
      {...handlers}
      {...props}
    >
      {isHovered && <HoverBackground />}
      <span className="absolute right-2 flex size-3.5 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <HugeiconsIcon icon={Tick02Icon} className="size-4" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <span className={cn("relative z-10")}>
        <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      </span>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.Separator>>) {
  return (
    <SelectPrimitive.Separator
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select-separator"
      className={cn("bg-border pointer-events-none -mx-1 my-1 h-px", className)}
      {...props}
    />
  );
}

function SelectScrollUpButton({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.ScrollUpButton>>) {
  return (
    <SelectPrimitive.ScrollUpButton
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select-scroll-up-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className,
      )}
      {...props}
    >
      <HugeiconsIcon icon={ArrowUp01Icon} className="size-4" />
    </SelectPrimitive.ScrollUpButton>
  );
}

function SelectScrollDownButton({
  className,
  dataTestId,
  dataEcho,
  ...props
}: WithTestId<React.ComponentProps<typeof SelectPrimitive.ScrollDownButton>>) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-slot="select-scroll-down-button"
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className,
      )}
      {...props}
    >
      <HugeiconsIcon icon={ArrowDown01Icon} className="size-4" />
    </SelectPrimitive.ScrollDownButton>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
