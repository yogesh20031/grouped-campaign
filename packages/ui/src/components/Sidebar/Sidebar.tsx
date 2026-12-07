"use client";

import type { VariantProps } from "class-variance-authority";
import * as React from "react";
import { useEffect } from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import { Separator } from "../Separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "../Sheet";
import { Skeleton } from "../Skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../Tooltips";
import { useIsClient, useIsomorphicLayoutEffect, useMediaQuery } from "../../hooks";
import { cn } from "../../lib/utils";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { ChevronLeft } from "lucide-react";

import type { SidebarContextProps } from "./useSidebar";
import { SidebarContext, useSidebar } from "./useSidebar";

const SIDEBAR_COOKIE_NAME = "sidebar_state";
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_KEYBOARD_SHORTCUT = "b";

export interface GetSidebarNavButtonClassesParams {
  depth: number;
  isLocked: boolean;
  isMenuButtonActive: boolean;
  isCollapsedIconActive: boolean;
  isSidebarCollapsed: boolean;
  isCollapsibleOpen: boolean;
  hasItems: boolean;
}

export const getSidebarNavButtonClasses = ({
  depth,
  isLocked,
  isMenuButtonActive,
  isCollapsedIconActive,
  isSidebarCollapsed,
  isCollapsibleOpen,
  hasItems,
}: GetSidebarNavButtonClassesParams): string => {
  return cn(
    "text-text-primary gap-2.5 text-[13px] leading-5",
    "hover:text-text-primary/70 hover:bg-nav-hover! dark:hover:bg-white/5!",
    depth === 0
      ? "h-9 w-full rounded-4xl px-3 py-1.5 font-medium group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:gap-0 group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:p-2 [&>svg]:size-4 group-data-[collapsible=icon]:[&>svg]:size-5"
      : "text-text-secondary hover:text-text-primary h-8 w-full gap-2.5 rounded-4xl py-1 pr-3 pl-2.5 text-xs font-normal [&>svg]:size-3.5 [&>svg]:opacity-80",
    isLocked && "cursor-not-allowed opacity-60",
    !isLocked &&
      isMenuButtonActive &&
      "before:bg-primary relative before:absolute before:top-1/2 before:h-2 before:w-1 before:-translate-y-1/2 before:rounded-r-full before:content-['']",
    !isLocked &&
      isMenuButtonActive &&
      (depth === 0 ? "before:-left-3" : "before:-left-[42px]"),
    !isLocked && isCollapsedIconActive && isSidebarCollapsed && "rounded-full!",
    isCollapsibleOpen && hasItems && "mb-0 group-data-[collapsible=icon]:mb-0",
  );
};

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  // Below Tailwind's `lg` the sidebar is a sheet; every trigger that opens it
  // (MobileTopBar, alcyone's header) must stay visible up to the same edge.
  const isMobile = useMediaQuery("(max-width: 1023.98px)", {
    initializeWithValue: false,
  });
  const [openMobile, setOpenMobile] = React.useState(false);
  const [_open, _setOpen] = React.useState(defaultOpen);

  useIsomorphicLayoutEffect(() => {
    if (openProp !== undefined) return;
    const match = document.cookie.match(
      new RegExp(`(?:^|; )${SIDEBAR_COOKIE_NAME}=(true|false)`),
    );
    if (match) _setOpen(match[1] === "true");
  }, []);

  const open = openProp ?? _open;

  const setOpen = React.useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const next = typeof value === "function" ? value(open) : value;
      setOpenProp ? setOpenProp(next) : _setOpen(next);
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${next}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
    },
    [setOpenProp, open],
  );

  const toggleSidebar = React.useCallback(
    () => (isMobile ? setOpenMobile((v) => !v) : setOpen((v) => !v)),
    [isMobile, setOpen],
  );

  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === SIDEBAR_KEYBOARD_SHORTCUT && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  const state = !isMobile && open ? "expanded" : "collapsed";

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--sidebar-width",
      state === "collapsed" ? "64px" : "256px",
    );
  }, [state]);

  const contextValue = React.useMemo<SidebarContextProps>(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar,
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar],
  );

  return (
    <SidebarContext.Provider value={contextValue}>
      <TooltipProvider delayDuration={0}>
        <div
          data-slot="sidebar-wrapper"
          style={
            {
              "--sidebar-width": "256px",
              "--sidebar-width-icon": "64px",
              ...style,
            } as React.CSSProperties
          }
          className={cn(
            "group/sidebar-wrapper has-data-[variant=inset]:bg-card flex min-h-svh w-full",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}

function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  innerClassName,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
  /** Extra classes for the inner panel, e.g. to drop its rounded card look for a flush sidebar. */
  innerClassName?: string;
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();
  const isClient = useIsClient();

  if (collapsible === "none") {
    return (
      <div
        data-slot="sidebar"
        className={cn(
          "text-sidebar-foreground relative flex h-full w-(--sidebar-width) flex-col",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  }

  if (isMobile) {
    return (
      <>
        <Sheet open={openMobile} onOpenChange={setOpenMobile} {...props}>
          <SheetContent
            data-sidebar="sidebar"
            data-slot="sidebar"
            data-mobile="true"
            className="text-sidebar-foreground bg-card! w-64 overflow-visible p-0 [&>button]:hidden"
            style={{ "--sidebar-width": "16rem" } as React.CSSProperties}
            side={side}
          >
            <SheetHeader className="sr-only">
              <SheetTitle>Sidebar</SheetTitle>
              <SheetDescription>Displays the mobile sidebar.</SheetDescription>
            </SheetHeader>
            <div
              data-sidebar="sidebar"
              data-slot="sidebar-inner"
              className="flex h-full w-full flex-col gap-4 overflow-visible rounded-4xl px-3 py-4"
            >
              {children}
            </div>
            <button
              data-testid="sidebar-sheet-close"
              onClick={() => setOpenMobile(false)}
              className="bg-background text-foreground ring-sidebar-ring absolute top-2 -right-6 z-30 flex h-6 w-6 items-center justify-center rounded-full p-0 shadow-sm hover:cursor-pointer!"
              aria-label="Close sidebar"
            >
              <ChevronLeft className="size-3.5" />
            </button>
          </SheetContent>
        </Sheet>
      </>
    );
  }

  const isFloatingOrInset = variant === "floating" || variant === "inset";
  const isIconCollapsed = collapsible === "icon" && state === "collapsed";
  const widthClasses = isIconCollapsed
    ? isFloatingOrInset
      ? "w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
      : "w-(--sidebar-width-icon)"
    : isFloatingOrInset
      ? "w-[calc(var(--sidebar-width)+(--spacing(4)))]"
      : "w-(--sidebar-width)";
  const transitionClasses =
    isClient &&
    "ease-out-strong transition-[width] duration-200 motion-reduce:transition-none";

  return (
    <div
      className="group peer text-foreground hidden lg:block"
      data-state={state}
      data-collapsible={state === "collapsed" ? collapsible : ""}
      data-variant={variant}
      data-side={side}
      data-slot="sidebar"
    >
      <div
        data-slot="sidebar-gap"
        className={cn(
          "relative bg-transparent",
          "group-data-[collapsible=offcanvas]:w-0",
          "group-data-[side=right]:rotate-180",
          transitionClasses,
          widthClasses,
        )}
      />
      <div
        data-slot="sidebar-container"
        className={cn(
          "fixed top-0 bottom-0 z-30 hidden flex-col lg:flex",
          side === "left"
            ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]"
            : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
          isFloatingOrInset && (side === "left" ? "py-4 pl-4" : "py-4 pr-4"),
          transitionClasses,
          widthClasses,
          className,
        )}
        {...props}
      >
        <div
          data-sidebar="sidebar"
          data-slot="sidebar-inner"
          className={cn(
            "bg-card border-border flex h-full w-full flex-col overflow-visible rounded-4xl border",
            "shadow-[0_1px_2px_rgb(0_0_0/0.04)]",
            state === "collapsed" ? "gap-4 px-2 py-3" : "gap-4 px-3 py-4",
            innerClassName,
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function VeelLogo({ className }: { className?: string }) {
  return (
    <img
      src="https://veelapp.com/favicon.svg"
      alt="Veel Logo"
      className={className}
    />
  );
}

function SidebarTrigger({
  className,
  onClick,
  dataEcho,
  dataTestId,
  children,
  ...props
}: React.ComponentProps<typeof Button> & {
  dataEcho?: string;
  dataTestId?: string;
}) {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      data-testid={dataTestId}
      data-echo={dataEcho}
      onClick={(e) => {
        onClick?.(e);
        toggleSidebar();
      }}
      className={cn(
        "ease-out-strong inline-flex items-center justify-center rounded-full p-1 transition-colors duration-150 hover:cursor-pointer!",

        className,
      )}
      {...props}
    >
      {children ?? <VeelLogo className="size-8 rounded-full" />}
      <span className="sr-only">Toggle Sidebar</span>
    </button>
  );
}

function SidebarLogo({
  className,
  href = "/",
  onClick,
}: React.ComponentProps<"a">) {
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  return (
    <a
      href={href}
      onClick={onClick}
      data-slot="sidebar-logo"
      className={cn("flex items-start justify-start", className)}
    >
      {isCollapsed ? (
        <VeelLogo className="h-10 w-10 rounded-full" />
      ) : (
        <>
          <img
            src="https://veelapp.com/logo.svg"
            alt="Veel Logo"
            className="h-10 w-auto dark:hidden"
          />
          <img
            src="https://veelapp.com/logo-white.svg"
            alt="Veel Logo"
            className="hidden h-10 w-auto dark:block"
          />
        </>
      )}
    </a>
  );
}

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar, isMobile } = useSidebar();

  if (isMobile) return null;

  return (
    <button
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      onClick={toggleSidebar}
      title="Toggle Sidebar"
      className={cn(
        "absolute inset-y-0 z-10 hidden w-4 -translate-x-1/2 transition-all ease-linear after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] sm:flex",
        "group-data-[side=left]:-right-4 group-data-[side=right]:left-0",
        "[[data-side=left][data-state=collapsed]_&]:cursor-e-resize [[data-side=right][data-state=collapsed]_&]:cursor-w-resize",
        "[[data-side=left][data-state=expanded]_&]:cursor-w-resize [[data-side=right][data-state=expanded]_&]:cursor-e-resize",
        "group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full",
        "[[data-side=left][data-collapsible=offcanvas]_&]:-right-2 [[data-side=right][data-collapsible=offcanvas]_&]:-left-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarInset({ className, ...props }: React.ComponentProps<"main">) {
  return (
    <main
      data-slot="sidebar-inset"
      className={cn(
        "relative flex w-full flex-1 flex-col gap-6 rounded-xl",
        "lg:peer-data-[variant=inset]:m-2 lg:peer-data-[variant=inset]:ml-0 lg:peer-data-[variant=inset]:rounded-xl lg:peer-data-[variant=inset]:shadow-sm lg:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarInput({
  className,
  dataTestId,
  dataEcho,
  ...props
}: React.ComponentProps<typeof Input>) {
  return (
    <Input
      dataTestId={dataTestId}
      dataEcho={dataEcho}
      data-slot="sidebar-input"
      data-sidebar="input"
      className={cn("bg-background h-8 w-full shadow-none", className)}
      {...props}
    />
  );
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 rounded-none!", className)}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn(
        "flex flex-col gap-2 rounded-none! group-data-[collapsible=icon]:items-center",
        className,
      )}
      {...props}
    />
  );
}

function SidebarSeparator({
  className,
  ...props
}: React.ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn("bg-border mx-2 w-auto", className)}
      {...props}
    />
  );
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "-mx-3 flex min-h-0 flex-1 flex-col gap-2 overflow-x-clip overflow-y-scroll px-3 group-data-[collapsible=icon]:-mx-2 group-data-[collapsible=icon]:px-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col py-1", className)}
      {...props}
    />
  );
}

function SidebarGroupLabel({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      data-slot="sidebar-group-label"
      data-sidebar="group-label"
      className={cn(
        "text-foreground/70 ring-sidebar-ring flex h-8 shrink-0 items-center px-2 text-xs outline-hidden transition-[margin,opacity] duration-200 ease-linear focus-visible:ring-2 [&>svg]:size-6 [&>svg]:shrink-0",
        "group-data-[collapsible=icon]:-mt-8 group-data-[collapsible=icon]:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroupAction({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="sidebar-group-action"
      data-sidebar="group-action"
      className={cn(
        "text-foreground ring-sidebar-ring hover:text-accent-foreground absolute top-3.5 right-3 flex aspect-square w-6 items-center justify-center p-0 outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-6 [&>svg]:shrink-0",
        "after:absolute after:-inset-2 md:after:hidden",
        "group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroupContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn(
        "flex w-full min-w-0 flex-col gap-1 group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  );
}

const sidebarMenuButtonVariants = cva(
  "peer/menu-button ring-sidebar-ring text-text-primary hover:text-text-primary/70 hover:bg-nav-hover flex w-full items-center gap-2.5 overflow-visible text-left text-[13px] leading-5 outline-hidden transition-[background-color,color,box-shadow,opacity] duration-150 group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:gap-0 group-data-[state=open]/collapsible:mb-0 group-data-[state=open]/collapsible:group-data-[collapsible=icon]:mb-0 hover:cursor-pointer disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:hover:bg-white/5 [&>*:not(:first-child)]:group-data-[collapsible=icon]:hidden [&>span:last-child]:truncate [&>svg]:size-5 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "",
        outline: "bg-background",
      },
      size: {
        default:
          "h-9 rounded-4xl px-3 py-1.5 font-medium group-data-[collapsible=icon]:size-10 group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:p-2",
        sm: "h-8 rounded-4xl px-2 py-1 text-xs",
        lg: "h-10 rounded-4xl p-0!",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  depth = 0,
  isLocked = false,
  hasItems = false,
  hasActiveChild = false,
  isCollapsibleOpen = false,
  isMenuButtonActive,
  isCollapsedIconActive,
  tooltip,
  className,
  dataTestId,
  dataEcho,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  isActive?: boolean;
  depth?: number;
  isLocked?: boolean;
  hasItems?: boolean;
  hasActiveChild?: boolean;
  isCollapsibleOpen?: boolean;
  isMenuButtonActive?: boolean;
  isCollapsedIconActive?: boolean;
  dataTestId: string;
  dataEcho?: string;
  tooltip?: string;
} & VariantProps<typeof sidebarMenuButtonVariants>) {
  const Comp = asChild ? Slot : "button";
  const buttonRef = React.useRef<HTMLElement | null>(null);
  const { isMobile, state } = useSidebar();
  const isSidebarCollapsed = state === "collapsed" && !isMobile;
  const isLockedLike = isLocked || Boolean(props.disabled);
  const effectiveIsActive = isLockedLike ? false : isActive;
  const resolvedHasItems = hasItems;
  const resolvedHasActiveChild = hasActiveChild;
  const resolvedIsCollapsibleOpen = isCollapsibleOpen;

  const resolvedMenuButtonActive =
    isMenuButtonActive ??
    (effectiveIsActive ||
      (resolvedHasItems &&
        resolvedHasActiveChild &&
        !resolvedIsCollapsibleOpen));
  const resolvedCollapsedIconActive =
    isCollapsedIconActive ??
    (isSidebarCollapsed &&
      (effectiveIsActive || (resolvedHasItems && resolvedHasActiveChild)));

  const defaultNavButtonClasses =
    variant === "default" && size === "default"
      ? getSidebarNavButtonClasses({
          depth,
          isLocked: isLockedLike,
          isMenuButtonActive: resolvedMenuButtonActive,
          isCollapsedIconActive: resolvedCollapsedIconActive,
          isSidebarCollapsed,
          isCollapsibleOpen: resolvedIsCollapsibleOpen,
          hasItems: resolvedHasItems,
        })
      : "";

  const button = (
    <Comp
      ref={buttonRef as never}
      data-slot="sidebar-menu-button"
      data-testid={dataTestId}
      data-echo={dataEcho}
      data-sidebar="menu-button"
      data-size={size}
      data-active={effectiveIsActive}
      className={cn(
        sidebarMenuButtonVariants({ variant, size }),
        defaultNavButtonClasses,
        isLockedLike &&
          "pointer-events-none hover:bg-transparent! dark:hover:bg-transparent!",
        className,
      )}
      {...props}
    />
  );

  if (!tooltip || !isSidebarCollapsed || isLockedLike) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={12}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

function SidebarMenuAction({
  className,
  asChild = false,
  showOnHover = false,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  showOnHover?: boolean;
}) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="sidebar-menu-action"
      data-sidebar="menu-action"
      className={cn(
        "text-sidebar-foreground ring-sidebar-ring hover:text-sidebar-accent-foreground peer-hover/menu-button:text-sidebar-accent-foreground absolute right-1 flex aspect-square w-5 items-center justify-center p-0 outline-hidden transition-transform focus-visible:ring-2 [&>svg]:size-4 [&>svg]:shrink-0",
        "after:absolute after:-inset-2 md:after:hidden",
        "peer-data-[size=default]/menu-button:top-2 peer-data-[size=lg]/menu-button:top-2.5 peer-data-[size=sm]/menu-button:top-1.5",
        "group-data-[collapsible=icon]:hidden",
        showOnHover &&
          "peer-data-[active=true]/menu-button:text-sidebar-accent-foreground group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 data-[state=open]:opacity-100 md:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuBadge({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none flex h-auto items-center justify-center rounded-full px-2 py-3 text-[10px] tabular-nums select-none",
        "group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: React.ComponentProps<"div"> & { showIcon?: boolean }) {
  const width = React.useMemo(
    () => `${Math.floor(Math.random() * 40) + 50}%`,
    [],
  );

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-2 px-2", className)}
      {...props}
    >
      {showIcon && (
        <Skeleton className="size-6" data-sidebar="menu-skeleton-icon" />
      )}
      <Skeleton
        className="h-4 max-w-(--skeleton-width) flex-1"
        data-sidebar="menu-skeleton-text"
        style={{ "--skeleton-width": width } as React.CSSProperties}
      />
    </div>
  );
}

function SidebarMenuSub({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "border-border/50 mt-0.5 mb-2 ml-[21px] flex min-w-0 flex-col border-l pl-2",
        "group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuSubItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative gap-4", className)}
      {...props}
    />
  );
}

function SidebarMenuSubButton({
  asChild = false,
  size = "md",
  isActive = false,
  isLocked = false,
  isCollapsibleOpen = false,
  hasItems = false,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean;
  size?: "sm" | "md";
  isActive?: boolean;
  isLocked?: boolean;
  isCollapsibleOpen?: boolean;
  hasItems?: boolean;
}) {
  const Comp = asChild ? Slot : "a";
  const { isMobile, state } = useSidebar();
  const isSidebarCollapsed = state === "collapsed" && !isMobile;
  const isLockedLike = isLocked || Boolean(props["aria-disabled"]);
  const effectiveIsActive = isLockedLike ? false : isActive;

  const defaultNavButtonClasses =
    size === "md"
      ? getSidebarNavButtonClasses({
          depth: 1,
          isLocked: isLockedLike,
          isMenuButtonActive: effectiveIsActive,
          isCollapsedIconActive: false,
          isSidebarCollapsed,
          isCollapsibleOpen,
          hasItems,
        })
      : "";

  return (
    <Comp
      data-slot="sidebar-menu-sub-button"
      data-sidebar="menu-sub-button"
      data-size={size}
      data-active={effectiveIsActive}
      className={cn(
        "flex min-w-0 items-center self-stretch overflow-visible outline-hidden transition-[background-color,color,box-shadow,opacity] duration-150",
        "text-text-primary ring-sidebar-ring focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&>span:last-child]:truncate [&>svg]:size-5 [&>svg]:shrink-0",
        "hover:cursor-pointer",
        defaultNavButtonClasses,
        isLockedLike &&
          "pointer-events-none hover:bg-transparent! dark:hover:bg-transparent!",
        size === "sm" && "h-8 text-xs",
        "group-data-[collapsible=icon]:hidden",
        className,
      )}
      {...props}
    />
  );
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarLogo,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
};
