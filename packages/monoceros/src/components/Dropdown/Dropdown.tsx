import type { WithTestId } from "../../lib/utils";
import * as React from "react";
import { cn } from "../../lib/utils";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { CheckIcon, ChevronRightIcon, CircleIcon } from "lucide-react";
import { motion } from "motion/react";

type DropdownMenuItemVariant =
  "default" | "destructive" | "success" | "warning";

interface HoverContextValue {
  hoveredId: string | null;
  setHoveredId: (id: string | null) => void;
}

interface DropdownMenuItemProps extends WithTestId<
  React.ComponentProps<typeof DropdownMenuPrimitive.Item>
> {
  inset?: boolean;
  variant?: DropdownMenuItemVariant;
  hoverClassName?: string;
}

interface InsetProps {
  inset?: boolean;
}

const ANIMATION_CONFIG = {
  type: "spring",
  stiffness: 500,
  damping: 30,
} as const;

const CONTENT_ANIMATION_CLASSES = [
  "data-[state=open]:animate-in data-[state=closed]:animate-out",
  "data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0",
  "data-[state=open]:zoom-in-95 data-[state=closed]:zoom-out-95",
  "data-[side=bottom]:data-[state=open]:slide-in-from-top-2 data-[side=bottom]:data-[state=closed]:slide-out-to-top-2",
  "data-[side=left]:data-[state=open]:slide-in-from-right-2 data-[side=left]:data-[state=closed]:slide-out-to-right-2",
  "data-[side=right]:data-[state=open]:slide-in-from-left-2 data-[side=right]:data-[state=closed]:slide-out-to-left-2",
  "data-[side=top]:data-[state=open]:slide-in-from-bottom-2 data-[side=top]:data-[state=closed]:slide-out-to-bottom-2",
] as const;

const BASE_ITEM_CLASSES = [
  "relative flex cursor-default justify-between items-center gap-2 rounded-sm text-sm outline-hidden select-none",
  "data-disabled:pointer-events-none data-disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
] as const;

const DropdownMenuContentContext = React.createContext<HoverContextValue>({
  hoveredId: null,
  setHoveredId: () => {},
});

const useDropdownHover = () => {
  const context = React.useContext(DropdownMenuContentContext);
  const itemId = React.useId();
  const isHovered = context.hoveredId === itemId;

  const handlers = React.useMemo(
    () => ({
      onMouseEnter: () => context.setHoveredId(itemId),
      onMouseLeave: () => context.setHoveredId(null),
      onFocus: () => context.setHoveredId(itemId),
    }),
    [context, itemId],
  );

  return { isHovered, handlers };
};
interface HoverBackgroundProps {
  variant?: DropdownMenuItemVariant;
  customClassName?: string;
}

const HoverBackgroundComponent: React.FC<HoverBackgroundProps> = ({
  variant = "default",
  customClassName,
}) => (
  <motion.div
    layoutId="dropdown-hover"
    className={cn(
      "absolute inset-0 rounded-sm",
      !customClassName && variant === "default" && "bg-primary/5",
      !customClassName &&
        variant === "destructive" &&
        "bg-destructive/10 dark:bg-destructive/20",
      !customClassName &&
        variant === "success" &&
        "bg-success/10 dark:bg-success/20",
      !customClassName &&
        variant === "warning" &&
        "bg-warning/10 dark:bg-warning/20",
      customClassName,
    )}
    initial={false}
    transition={ANIMATION_CONFIG}
  />
);

const HoverBackground = React.memo(HoverBackgroundComponent);
HoverBackground.displayName = "HoverBackground";

const ItemIndicatorWrapper: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => (
  <span className="pointer-events-none absolute left-2 z-10 flex size-3.5 items-center justify-center">
    <DropdownMenuPrimitive.ItemIndicator>
      {children}
    </DropdownMenuPrimitive.ItemIndicator>
  </span>
);

const DropdownMenu: React.FC<
  WithTestId<React.ComponentProps<typeof DropdownMenuPrimitive.Root>>
> = ({ dataTestId, ...props }) => (
  <DropdownMenuPrimitive.Root
    data-testid={dataTestId}
    data-slot="dropdown-menu"
    {...props}
  />
);
DropdownMenu.displayName = "DropdownMenu";

const DropdownMenuPortal: React.FC<
  React.ComponentProps<typeof DropdownMenuPrimitive.Portal>
> = ({ ...props }) => (
  <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
);
DropdownMenuPortal.displayName = "DropdownMenuPortal";

const DropdownMenuTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Trigger>,
  WithTestId<React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>>
>(({ dataTestId, ...props }, ref) => (
  <DropdownMenuPrimitive.Trigger
    ref={ref}
    data-testid={dataTestId}
    data-slot="dropdown-menu-trigger"
    {...props}
  />
));
DropdownMenuTrigger.displayName = "DropdownMenuTrigger";

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  WithTestId<React.ComponentProps<typeof DropdownMenuPrimitive.Content>>
>(({ className, sideOffset = 4, children, dataTestId, ...props }, ref) => {
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);

  const contextValue = React.useMemo(
    () => ({ hoveredId, setHoveredId }),
    [hoveredId],
  );

  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={ref}
        data-testid={dataTestId}
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(
          ...CONTENT_ANIMATION_CLASSES,
          "bg-card text-popover-foreground z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-32 border",
          "origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md p-1 shadow-lg",
          className,
        )}
        {...props}
      >
        <DropdownMenuContentContext.Provider value={contextValue}>
          {children}
        </DropdownMenuContentContext.Provider>
      </DropdownMenuPrimitive.Content>
    </DropdownMenuPrimitive.Portal>
  );
});
DropdownMenuContent.displayName = "DropdownMenuContent";

const DropdownMenuGroup: React.FC<
  React.ComponentProps<typeof DropdownMenuPrimitive.Group>
> = ({ ...props }) => (
  <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
);
DropdownMenuGroup.displayName = "DropdownMenuGroup";

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  DropdownMenuItemProps
>(
  (
    {
      className,
      inset,
      variant = "default",
      hoverClassName,
      children,
      dataTestId,
      ...props
    },
    ref,
  ) => {
    const { isHovered, handlers } = useDropdownHover();

    return (
      <DropdownMenuPrimitive.Item
        ref={ref}
        data-testid={dataTestId}
        data-slot="dropdown-menu-item"
        data-inset={inset}
        data-variant={variant}
        {...handlers}
        className={cn(
          ...BASE_ITEM_CLASSES,
          "px-2 py-1.5",
          "data-inset:pl-8",
          "[&_svg:not([class*='text-'])]:text-text-secondary",
          variant === "destructive" &&
            "text-destructive [&_svg]:text-destructive!",
          variant === "success" && "text-success [&_svg]:text-success!",
          variant === "warning" && "text-warning [&_svg]:text-warning!",
          className,
        )}
        {...props}
      >
        {isHovered && (
          <HoverBackground variant={variant} customClassName={hoverClassName} />
        )}
        <span
          className={cn(
            "relative z-10 flex w-full items-center gap-2",
            isHovered && variant === "destructive" && "text-destructive",
            isHovered && variant === "success" && "text-success",
            isHovered && variant === "warning" && "text-warning",
            isHovered && variant === "default" && "text-accent-foreground",
          )}
        >
          {children}
        </span>
      </DropdownMenuPrimitive.Item>
    );
  },
);
DropdownMenuItem.displayName = "DropdownMenuItem";

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  WithTestId<
    React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>
  > & {
    variant?: DropdownMenuItemVariant;
    hoverClassName?: string;
  }
>(
  (
    {
      className,
      children,
      dataTestId,
      variant = "default",
      hoverClassName,
      ...props
    },
    ref,
  ) => {
    const { isHovered, handlers } = useDropdownHover();

    return (
      <DropdownMenuPrimitive.CheckboxItem
        ref={ref}
        data-testid={dataTestId}
        data-slot="dropdown-menu-checkbox-item"
        data-variant={variant}
        {...handlers}
        className={cn(
          ...BASE_ITEM_CLASSES,
          "py-1.5 pr-2 pl-8",
          variant === "destructive" &&
            "text-destructive [&_svg]:text-destructive!",
          variant === "success" && "text-success [&_svg]:text-success!",
          variant === "warning" && "text-warning [&_svg]:text-warning!",
          className,
        )}
        {...props}
      >
        {isHovered && (
          <HoverBackground variant={variant} customClassName={hoverClassName} />
        )}
        <ItemIndicatorWrapper>
          <CheckIcon className="size-4" />
        </ItemIndicatorWrapper>
        <span
          className={cn(
            "relative z-10",
            isHovered && variant === "destructive" && "text-destructive",
            isHovered && variant === "success" && "text-success",
            isHovered && variant === "warning" && "text-warning",
            isHovered && variant === "default" && "text-accent-foreground",
          )}
        >
          {children}
        </span>
      </DropdownMenuPrimitive.CheckboxItem>
    );
  },
);
DropdownMenuCheckboxItem.displayName = "DropdownMenuCheckboxItem";

const DropdownMenuRadioGroup: React.FC<
  React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>
> = ({ ...props }) => (
  <DropdownMenuPrimitive.RadioGroup
    data-slot="dropdown-menu-radio-group"
    {...props}
  />
);
DropdownMenuRadioGroup.displayName = "DropdownMenuRadioGroup";

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  WithTestId<React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem>> & {
    variant?: DropdownMenuItemVariant;
    hoverClassName?: string;
  }
>(
  (
    {
      className,
      children,
      dataTestId,
      variant = "default",
      hoverClassName,
      ...props
    },
    ref,
  ) => {
    const { isHovered, handlers } = useDropdownHover();

    return (
      <DropdownMenuPrimitive.RadioItem
        ref={ref}
        data-testid={dataTestId}
        data-slot="dropdown-menu-radio-item"
        data-variant={variant}
        {...handlers}
        className={cn(
          ...BASE_ITEM_CLASSES,
          "py-1.5 pr-2 pl-8",
          variant === "destructive" &&
            "text-destructive [&_svg]:text-destructive!",
          variant === "success" && "text-success [&_svg]:text-success!",
          variant === "warning" && "text-warning [&_svg]:text-warning!",
          className,
        )}
        {...props}
      >
        {isHovered && (
          <HoverBackground variant={variant} customClassName={hoverClassName} />
        )}
        <ItemIndicatorWrapper>
          <CircleIcon className="size-2 fill-current" />
        </ItemIndicatorWrapper>
        <span
          className={cn(
            "relative z-10",
            isHovered && variant === "destructive" && "text-destructive",
            isHovered && variant === "success" && "text-success",
            isHovered && variant === "warning" && "text-warning",
            isHovered && variant === "default" && "text-accent-foreground",
          )}
        >
          {children}
        </span>
      </DropdownMenuPrimitive.RadioItem>
    );
  },
);
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem";

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentProps<typeof DropdownMenuPrimitive.Label> & InsetProps
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    data-slot="dropdown-menu-label"
    data-inset={inset}
    className={cn("px-2 py-1.5 text-sm font-medium data-inset:pl-8", className)}
    {...props}
  />
));
DropdownMenuLabel.displayName = "DropdownMenuLabel";

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentProps<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    data-slot="dropdown-menu-separator"
    className={cn("bg-border -mx-1 my-1 h-px", className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName = "DropdownMenuSeparator";

const DropdownMenuShortcut = React.forwardRef<
  HTMLSpanElement,
  React.ComponentProps<"span">
>(({ className, ...props }, ref) => (
  <span
    ref={ref}
    data-slot="dropdown-menu-shortcut"
    className={cn(
      "text-muted-foreground ml-auto text-xs tracking-widest",
      className,
    )}
    {...props}
  />
));
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

const DropdownMenuSub: React.FC<
  React.ComponentProps<typeof DropdownMenuPrimitive.Sub>
> = ({ ...props }) => (
  <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
);
DropdownMenuSub.displayName = "DropdownMenuSub";

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> &
    InsetProps & {
      variant?: DropdownMenuItemVariant;
      hoverClassName?: string;
    }
>(
  (
    {
      className,
      inset,
      children,
      variant = "default",
      hoverClassName,
      ...props
    },
    ref,
  ) => {
    const { isHovered, handlers } = useDropdownHover();

    return (
      <DropdownMenuPrimitive.SubTrigger
        ref={ref}
        data-slot="dropdown-menu-sub-trigger"
        data-inset={inset}
        data-variant={variant}
        {...handlers}
        className={cn(
          ...BASE_ITEM_CLASSES,
          "px-2 py-1.5",
          "data-inset:pl-8",
          "data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
          "[&_svg:not([class*='text-'])]:text-text-secondary",
          variant === "destructive" &&
            "text-destructive [&_svg]:text-destructive!",
          variant === "success" && "text-success [&_svg]:text-success!",
          variant === "warning" && "text-warning [&_svg]:text-warning!",
          className,
        )}
        {...props}
      >
        {isHovered && (
          <HoverBackground variant={variant} customClassName={hoverClassName} />
        )}
        <span
          className={cn(
            "relative z-10 flex w-full items-center gap-2",
            isHovered && variant === "destructive" && "text-destructive",
            isHovered && variant === "success" && "text-success",
            isHovered && variant === "warning" && "text-warning",
            isHovered && variant === "default" && "text-accent-foreground",
          )}
        >
          {children}
          <ChevronRightIcon className="ml-auto size-4 shrink-0" />
        </span>
      </DropdownMenuPrimitive.SubTrigger>
    );
  },
);
DropdownMenuSubTrigger.displayName = "DropdownMenuSubTrigger";

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentProps<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.SubContent
    ref={ref}
    data-slot="dropdown-menu-sub-content"
    className={cn(
      ...CONTENT_ANIMATION_CLASSES,
      "bg-card text-popover-foreground z-50 min-w-32 border",
      "origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md p-1 shadow-lg",
      className,
    )}
    {...props}
  />
));
DropdownMenuSubContent.displayName = "DropdownMenuSubContent";

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};
