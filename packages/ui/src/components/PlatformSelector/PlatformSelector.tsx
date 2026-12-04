import type { Variants } from "motion/react";
import { cn } from "../../lib/utils";
import { Plus } from "lucide-react";
import { motion } from "motion/react";

import type { LinkedPlatform, PlatformConfig, SocialPlatformId } from "./types";
import { Avatar, AvatarFallback, AvatarImage } from "../Avatar";
import { Popover, PopoverContent, PopoverTrigger } from "../Popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltips";
import { AVAILABLE_SOCIAL_PLATFORMS } from "./constants";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, scale: 0.8, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 300,
      damping: 24,
    },
  },
};

export interface PlatformSelectorProps {
  connectedPlatforms: LinkedPlatform[];
  selectedPlatforms: string[];
  unlinkedPlatforms: PlatformConfig[];
  currentPlatform?: SocialPlatformId;
  isLinkingSocialMedia?: boolean;
  availablePlatforms?: PlatformConfig[];
  /** Platform ids that render greyed out and cannot be toggled. */
  disabledPlatforms?: string[];
  /** Tooltip shown on a disabled platform. */
  disabledReason?: string;
  onPlatformToggle: (platformId: string) => void;
  onLinkPlatform: (platformId: SocialPlatformId) => void;
  compact?: boolean;
  /** Heading above the tiles. Name who streams on them when that is not obvious. */
  title?: string;
  description?: string;
  /** Show only the platform icon, without the connected account's avatar. */
  iconOnly?: boolean;
}

export function PlatformSelector({
  connectedPlatforms,
  selectedPlatforms,
  unlinkedPlatforms,
  currentPlatform,
  isLinkingSocialMedia = false,
  availablePlatforms = AVAILABLE_SOCIAL_PLATFORMS,
  disabledPlatforms = [],
  disabledReason,
  onPlatformToggle,
  onLinkPlatform,
  compact = false,
  title = "Select Platforms",
  description,
  iconOnly = false,
}: PlatformSelectorProps) {
  // A workspace can link several accounts on the same platform. This selector
  // renders one tile per platform, so collapse the accounts down to the first
  // one for each platform.
  const uniquePlatforms = connectedPlatforms.filter(
    (linkedPlatform, index) =>
      connectedPlatforms.findIndex(
        (candidate) => candidate.platform === linkedPlatform.platform,
      ) === index,
  );

  return (
    <div>
      <h3
        className={cn(
          "font-medium",
          compact ? "mb-1.5 text-xs" : "mb-3 text-sm",
        )}
      >
        {title}
      </h3>
      {description ? (
        <p
          className={cn(
            "text-muted-foreground",
            compact ? "mb-2 text-xs" : "mb-4 text-sm",
          )}
        >
          {description}
        </p>
      ) : null}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={cn("flex flex-wrap", compact ? "gap-3" : "gap-6")}
      >
        {uniquePlatforms.map((linkedPlatform) => {
          const platform = availablePlatforms.find(
            (p) => p.id === linkedPlatform.platform,
          );
          if (!platform) return null;

          const isSelected = selectedPlatforms.includes(
            linkedPlatform.platform,
          );
          const isDisabled = disabledPlatforms.includes(
            linkedPlatform.platform,
          );
          const hoverBorder = isDisabled ? "" : "hover:border-primary/40";
          // motion writes an inline opacity, so dim the contents, not the button.
          const dimmed = isDisabled ? "opacity-40" : "";
          const BadgeIcon = platform.icon;

          const tile = (
            <motion.button
              type="button"
              key={linkedPlatform.platform}
              variants={itemVariants}
              disabled={isDisabled}
              onClick={() => onPlatformToggle(linkedPlatform.platform)}
              className={cn(
                "flex flex-col items-center border-0 bg-transparent p-0 text-left transition-all",
                compact ? "gap-1" : "gap-2",
                isDisabled
                  ? "cursor-not-allowed"
                  : "cursor-pointer hover:scale-105",
              )}
              aria-pressed={isSelected}
              aria-label={`${isSelected ? "Deselect" : "Select"} ${
                linkedPlatform.userName || platform.name
              }${isDisabled && disabledReason ? ` — ${disabledReason}` : ""}`}
            >
              {iconOnly ? (
                <div
                  className={cn(
                    "flex items-center justify-center rounded-full border-2 transition-all",
                    compact ? "size-14" : "size-16",
                    dimmed,
                    isSelected
                      ? "border-primary ring-primary/20 shadow-md ring-2"
                      : cn("border-muted/40 bg-card/50", hoverBorder),
                  )}
                >
                  {BadgeIcon && <BadgeIcon className="size-8" />}
                </div>
              ) : (
                <div className={cn("relative", dimmed)}>
                  <Avatar
                    className={cn(
                      "border-2 transition-all",
                      compact ? "size-14" : "size-16",
                      isSelected
                        ? "border-primary ring-primary/20 shadow-md ring-2"
                        : cn("border-muted/40", hoverBorder),
                    )}
                  >
                    <AvatarImage
                      src={linkedPlatform.avatarUrl ?? undefined}
                      alt={linkedPlatform.userName || platform.name}
                      className="rounded-full object-cover"
                    />
                    <AvatarFallback className="rounded-full text-sm font-medium">
                      {(linkedPlatform.userName || platform.name)
                        .charAt(0)
                        .toUpperCase()}
                    </AvatarFallback>
                  </Avatar>

                  {BadgeIcon && (
                    <div className="bg-background ring-background absolute -right-0.5 -bottom-0.5 flex size-6 items-center justify-center rounded-md ring-2">
                      <BadgeIcon className="size-5" />
                    </div>
                  )}
                </div>
              )}

              <span
                className={cn(
                  "max-w-20 truncate text-center text-xs",
                  isSelected ? "text-foreground" : "text-muted-foreground",
                  dimmed,
                )}
                title={
                  iconOnly
                    ? platform.name
                    : linkedPlatform.userName || platform.name
                }
              >
                {iconOnly
                  ? platform.name
                  : linkedPlatform.userName || platform.name}
              </span>
            </motion.button>
          );

          // A disabled button swallows pointer events, so the tooltip listens
          // on the wrapper instead.
          return isDisabled && disabledReason ? (
            <Tooltip key={linkedPlatform.platform}>
              <TooltipTrigger asChild>
                <span className="inline-flex">{tile}</span>
              </TooltipTrigger>
              <TooltipContent>{disabledReason}</TooltipContent>
            </Tooltip>
          ) : (
            tile
          );
        })}

        {unlinkedPlatforms.length > 0 && (
          <motion.div
            variants={itemVariants}
            className={cn("flex flex-col items-center", {
              "gap-1": compact,
              "gap-2": !compact,
            })}
          >
            <Popover>
              <PopoverTrigger
                asChild
                dataTestId="add-platform-trigger"
                data-echo="add-platform-trigger"
              >
                <button
                  type="button"
                  className={cn(
                    "border-muted/40 bg-card/50 hover:border-primary/40 hover:bg-card flex cursor-pointer items-center justify-center rounded-full border-2 border-dashed transition-all",
                    {
                      "size-14": compact,
                      "size-16": !compact,
                    },
                  )}
                  aria-label="Add platform"
                >
                  <Plus className="text-muted-foreground size-6" />
                </button>
              </PopoverTrigger>
              <PopoverContent
                align="start"
                className="flex flex-wrap gap-3 p-3"
              >
                {unlinkedPlatforms.map((platform) => {
                  const Icon = platform.icon;

                  return (
                    <button
                      type="button"
                      key={platform.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        onLinkPlatform(platform.id);
                      }}
                      className="flex cursor-pointer flex-col items-center gap-2 border-0 bg-transparent p-0 transition-all hover:scale-105"
                      aria-label={`Link ${platform.name}`}
                    >
                      <div className="border-muted/40 bg-card/50 hover:border-primary/40 relative flex size-12 items-center justify-center rounded-full border transition-all">
                        {Icon && (
                          <Icon
                            role="img"
                            aria-label={platform.name}
                            className="size-6"
                          />
                        )}
                        {currentPlatform === platform.id &&
                          isLinkingSocialMedia && (
                            <div className="bg-primary/10 absolute inset-0 flex items-center justify-center rounded-full">
                              <div className="border-primary size-11 animate-spin rounded-full border-2 border-t-transparent" />
                            </div>
                          )}
                      </div>
                      <span className="text-muted-foreground max-w-15 truncate text-center text-xs">
                        {platform.name}
                      </span>
                    </button>
                  );
                })}
              </PopoverContent>
            </Popover>
            <span className="text-muted-foreground max-w-20 truncate text-center text-xs">
              Add Platform
            </span>
          </motion.div>
        )}
      </motion.div>

      {connectedPlatforms.length === 0 && (
        <p className="text-muted-foreground mt-4 text-xs">
          Don&apos;t see your account available? Connect your social media
          platform on the social media integration page.
        </p>
      )}
    </div>
  );
}
