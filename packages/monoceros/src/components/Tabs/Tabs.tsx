import type { HTMLMotionProps, Transition } from "motion/react";
import * as React from "react";
import { cn } from "../../lib/utils";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { isMotionComponent, motion } from "motion/react";

import { tabsVariants } from "./tabVariants";

function getStrictContext<T>(contextName: string) {
  const Context = React.createContext<T | undefined>(undefined);

  const useContext = () => {
    const ctx = React.useContext(Context);
    if (ctx === undefined)
      throw new Error(
        `use${contextName} must be used within a ${contextName}Provider`,
      );
    return ctx;
  };
  return [Context.Provider, useContext] as const;
}

const [TabsProvider, useTabs] = getStrictContext<{
  direction: number;
  activeValue: string;
  orientation: "horizontal" | "vertical";
}>("TabsContext");

const [TabsVariantProvider, useTabsVariant] = getStrictContext<{
  variant: "default" | "solid" | "secondary" | "line" | "icon";
}>("TabsVariantContext");

type AnyProps = Record<string, unknown>;
type DOMMotionProps<T extends HTMLElement = HTMLElement> = Omit<
  HTMLMotionProps<keyof HTMLElementTagNameMap>,
  "ref"
> & { ref?: React.Ref<T> };

type WithAsChild<Base extends object> =
  | (Base & { asChild: true; children: React.ReactElement })
  | (Base & { asChild?: false });

type SlotProps<T extends HTMLElement = HTMLElement> = {
  children?: React.ReactNode;
} & DOMMotionProps<T>;

function mergeRefs<T>(
  ...refs: (React.Ref<T> | undefined)[]
): React.RefCallback<T> {
  return (node) =>
    refs.forEach((ref) => {
      if (!ref) return;
      if (typeof ref === "function") ref(node);
      else (ref as React.RefObject<T | null>).current = node;
    });
}

function mergeProps<T extends HTMLElement>(
  childProps: AnyProps,
  slotProps: DOMMotionProps<T>,
): AnyProps {
  const merged: AnyProps = { ...childProps, ...slotProps };
  if (childProps.className || slotProps.className)
    merged.className = cn(
      childProps.className as string,
      slotProps.className as string,
    );
  if (childProps.style || slotProps.style)
    merged.style = {
      ...(childProps.style as React.CSSProperties),
      ...(slotProps.style as React.CSSProperties),
    };
  return merged;
}

function Slot<T extends HTMLElement = HTMLElement>({
  children,
  ref,
  ...props
}: SlotProps<T>) {
  const isAlreadyMotion =
    React.isValidElement(children) &&
    typeof children.type === "object" &&
    children.type !== null &&
    isMotionComponent(children.type);

  const Base = React.useMemo(() => {
    if (!React.isValidElement(children)) return null;
    return isAlreadyMotion
      ? (children.type as React.ElementType)
      : motion.create(children.type as React.ElementType);
  }, [isAlreadyMotion, children]);

  if (!React.isValidElement(children) || !Base) return null;
  const { ref: childRef, ...childProps } = children.props as AnyProps;
  return (
    <Base
      {...mergeProps(childProps, props)}
      ref={mergeRefs(childRef as React.Ref<T>, ref)}
    />
  );
}

export type TabsContextType = {
  direction: number;
  activeValue: string;
  orientation: "horizontal" | "vertical";
};

export type TabsProps = React.ComponentProps<typeof TabsPrimitive.Root> & {
  children: React.ReactNode;
  variant?: "default" | "solid" | "secondary" | "line" | "icon";
  orientation?: "horizontal" | "vertical";
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

function Tabs({
  className,
  defaultValue,
  value,
  onValueChange,
  children,
  variant = "solid",
  orientation = "horizontal",
  ...props
}: TabsProps) {
  const [direction, setDirection] = React.useState(0);
  const [internalValue, setInternalValue] = React.useState(defaultValue ?? "");
  const tabValues = React.useRef<string[]>([]);

  React.useEffect(() => {
    const values: string[] = [];
    React.Children.forEach(children, (child) => {
      if (!React.isValidElement(child) || child.type !== TabsPrimitive.List)
        return;
      React.Children.forEach(
        (child.props as { children?: React.ReactNode }).children,
        (trigger) => {
          if (
            React.isValidElement(trigger) &&
            trigger.type === TabsPrimitive.Trigger &&
            typeof (trigger.props as { value?: string }).value === "string"
          )
            values.push((trigger.props as { value: string }).value);
        },
      );
    });
    tabValues.current = values;
  }, [children]);

  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : internalValue;

  const handleValueChange = React.useCallback(
    (val: string) => {
      const currentIndex = tabValues.current.indexOf(activeValue);
      const newIndex = tabValues.current.indexOf(val);
      setDirection(newIndex > currentIndex ? 1 : -1);
      if (!isControlled) setInternalValue(val);
      onValueChange?.(val);
    },
    [onValueChange, activeValue, isControlled],
  );

  return (
    <TabsVariantProvider value={{ variant }}>
      <TabsProvider value={{ direction, activeValue, orientation }}>
        <TabsPrimitive.Root
          data-slot="tabs"
          value={isControlled ? value : undefined}
          defaultValue={!isControlled ? defaultValue : undefined}
          onValueChange={handleValueChange}
          orientation={orientation}
          className={cn(
            orientation === "vertical"
              ? "flex flex-row gap-4"
              : "flex flex-col gap-2",
            className,
          )}
          {...props}
        >
          {children}
        </TabsPrimitive.Root>
      </TabsProvider>
    </TabsVariantProvider>
  );
}

export type TabsListProps = React.ComponentProps<typeof TabsPrimitive.List> & {
  children: React.ReactNode;
  highlightClassName?: string;
};

function TabsList({
  className,
  highlightClassName,
  children,
  ...props
}: TabsListProps) {
  const [pos, setPos] = React.useState({
    width: 0,
    left: 0,
    height: 0,
    top: 0,
  });
  const listRef = React.useRef<HTMLDivElement>(null);
  const { activeValue, orientation } = useTabs();
  const { variant } = useTabsVariant();
  const isLine = variant === "line";
  const isIcon = variant === "icon";
  const isVertical = orientation === "vertical";

  const measure = React.useCallback(() => {
    const list = listRef.current;
    if (!list || !activeValue) return;
    const activeTab = list.querySelector<HTMLElement>(`[data-state="active"]`);
    if (!activeTab) return;
    const tabRect = activeTab.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    setPos({
      width: tabRect.width,
      left: tabRect.left - listRect.left - list.clientLeft,
      height: tabRect.height,
      top: tabRect.top - listRect.top - list.clientTop,
    });
  }, [activeValue]);

  React.useEffect(() => {
    measure();
    if (!listRef.current) return;
    const ro = new ResizeObserver(measure);
    ro.observe(listRef.current);
    return () => ro.disconnect();
  }, [measure, orientation]);

  return (
    <TabsPrimitive.List
      ref={listRef}
      data-slot="tabs-list"
      className={cn(
        "text-text-secondary relative",
        isLine
          ? "rounded-none bg-transparent p-0 shadow-none"
          : isIcon
            ? "bg-background rounded-full p-1 shadow-xs"
            : "bg-background h-9 rounded-xl p-[3px] shadow-xs",
        isVertical
          ? "flex w-fit flex-col items-stretch justify-start"
          : "inline-flex w-fit items-center justify-center",
        isIcon && "gap-2",
        className,
      )}
      {...props}
    >
      <motion.div
        className={cn(highlightClassName, tabsVariants({ variant }))}
        initial={false}
        animate={
          isVertical
            ? { height: pos.height, top: pos.top }
            : { width: pos.width, left: pos.left }
        }
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        style={
          isLine
            ? isVertical
              ? { right: 0, left: "auto", width: 2, bottom: "auto" }
              : { bottom: 0, top: "auto", height: 2 }
            : isIcon && !isVertical
              ? { top: pos.top, bottom: "auto", height: pos.height }
              : isVertical
                ? { left: 4, right: 4 }
                : { top: 4, bottom: 4 }
        }
      />
      {children}
    </TabsPrimitive.List>
  );
}

export type TabsTriggerProps = WithAsChild<
  {
    value: string;
    children: React.ReactNode;
    dataTestId?: string;
    dataEcho?: string;
  } & HTMLMotionProps<"button">
>;

function TabsTrigger({
  ref,
  value,
  asChild = false,
  className,
  dataTestId,
  dataEcho,
  ...props
}: TabsTriggerProps) {
  const Component = asChild ? Slot : motion.button;
  const { variant } = useTabsVariant();
  const { orientation } = useTabs();
  const isLine = variant === "line";
  const isIcon = variant === "icon";
  const isVertical = orientation === "vertical";

  return (
    <TabsPrimitive.Trigger value={value} asChild>
      <Component
        ref={ref}
        data-slot="tabs-trigger"
        data-value={value}
        data-testid={dataTestId}
        data-echo={dataEcho}
        className={cn(
          "relative z-10 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none",
          "disabled:pointer-events-none disabled:opacity-50",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          isVertical
            ? "flex w-full items-center justify-start gap-1.5 px-3 py-2"
            : cn(
                "inline-flex items-center justify-center gap-1.5",
                !isIcon && "flex-1",
              ),
          isLine
            ? cn(
                "rounded-none px-3 pt-1 pb-2",
                "text-text-secondary/60 hover:text-text-secondary",
                "data-[state=active]:text-foreground",
              )
            : isIcon
              ? cn(
                  "size-8 shrink-0 rounded-full",
                  "hover:text-text-secondary/90",
                  "data-[state=active]:text-white dark:data-[state=active]:text-white",
                )
              : cn(
                  "h-[calc(100%-1px)] rounded-md px-2 py-1",
                  "hover:text-text-secondary/90",
                  "data-[state=active]:text-white dark:data-[state=active]:text-white",
                  variant === "secondary" &&
                    "data-[state=active]:text-text-primary",
                ),
          className,
        )}
        {...props}
      />
    </TabsPrimitive.Trigger>
  );
}

export type TabsContentsProps = React.ComponentProps<"div"> & {
  children: React.ReactNode;
  transition?: Transition;
};

function TabsContents({
  children,
  className,
  transition = {
    type: "spring",
    stiffness: 300,
    damping: 40,
    bounce: 0,
    restDelta: 0.01,
  },
  ...props
}: TabsContentsProps) {
  const { activeValue } = useTabs();
  const childrenArray = React.Children.toArray(children);

  const activeIndex = childrenArray.findIndex(
    (child): child is React.ReactElement<{ value: string }> =>
      React.isValidElement(child) &&
      typeof child.props === "object" &&
      child.props !== null &&
      "value" in child.props &&
      (child.props as { value: string }).value === activeValue,
  );

  return (
    <div
      data-slot="tabs-contents"
      className={cn("overflow-hidden", className)}
      {...props}
    >
      <motion.div
        className="-mx-2 flex"
        animate={{ x: activeIndex >= 0 ? `${activeIndex * -100}%` : 0 }}
        transition={transition}
      >
        {childrenArray.map((child, index) => {
          const value = React.isValidElement(child)
            ? (child.props as { value?: string }).value
            : undefined;
          const isActive = value === activeValue;
          return (
            <div
              key={value ?? index}
              className="w-full shrink-0 px-2"
              aria-hidden={!isActive}
              inert={!isActive}
            >
              {child}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}

export type TabsContentProps = React.ComponentPropsWithoutRef<
  typeof motion.div
> & {
  value: string;
  children: React.ReactNode;
  forceMount?: true;
};

function TabsContent({
  children,
  value,
  className,
  forceMount,
  ...props
}: TabsContentProps) {
  const { activeValue } = useTabs();
  const isActive = value === activeValue;

  return (
    <TabsPrimitive.Content value={value} forceMount={forceMount} asChild>
      <motion.div
        data-slot="tabs-content"
        className={cn("overflow-hidden", className)}
        initial={{ filter: "blur(0px)" }}
        animate={{ filter: isActive ? "blur(0px)" : "blur(2px)" }}
        exit={{ filter: "blur(0px)" }}
        transition={{ type: "spring", stiffness: 300, damping: 40 }}
        {...props}
      >
        {children}
      </motion.div>
    </TabsPrimitive.Content>
  );
}

export { Tabs, TabsContent, TabsContents, TabsList, TabsTrigger, useTabs };
