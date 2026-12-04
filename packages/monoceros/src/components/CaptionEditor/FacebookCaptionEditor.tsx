import type { ReactNode } from "react";
import { useLayoutEffect, useRef } from "react";
import facebookIcon from "../../assets/images/facebook.svg";
import { resolveIconSrc } from "../../helpers";
import { cn } from "../../lib/utils";
import { AlertCircle, Check, Loader2 } from "lucide-react";

import type { ScheduleSectionProps } from "./ScheduleSection";
import type { ContentFormat, FacebookProfile } from "./types";
import { AiIcon } from "../../svgs/AiIcon";
import { Alert, AlertDescription, AlertTitle } from "../Alert";
import { Avatar, AvatarFallback, AvatarImage } from "../Avatar";
import { Button } from "../Button";
import { Checkbox } from "../Checkbox";
import { Label } from "../Label";
import { Textarea } from "../TextArea";
import { useFieldError, useFieldRef } from "../videoShare/validation";
import { CaptionEditorShell } from "./CaptionEditorShell";
import { ProfileOwnershipIndicator } from "./ProfileOwnershipIndicator";
import { ScheduleSection } from "./ScheduleSection";
import {
  FACEBOOK_CHAR_LIMITS,
  // SOCIAL_MEDIA_LIMITS,
} from "./social-media-limits";

export interface FacebookCaptionEditorProps {
  contentFormat: ContentFormat[];
  caption: string;
  title?: string;
  onFormatChange: (format: ContentFormat[]) => void;
  onCaptionChange: (value: string) => void;
  onTitleChange?: (value: string) => void;
  onGenerate?: () => void;
  isGenerating?: boolean;
  profiles?: FacebookProfile[];
  loadingProfiles?: boolean;
  selectedProfileIds?: string[];
  onProfileIdsChange?: (ids: string[]) => void;
  /** Hide the Reel/Post/Story picker entirely (e.g. carousel share). */
  hideFormatOptions?: boolean;
  /** Content is an image — offer Post instead of Reel. */
  isImageContent?: boolean;
  schedule?: ScheduleSectionProps;
  collapsible?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterCaption?: ReactNode;
  footer?: ReactNode;
}

export function FacebookCaptionEditor({
  contentFormat,
  caption,
  // title = "",
  onFormatChange,
  onCaptionChange,
  // onTitleChange,
  onGenerate,
  isGenerating = false,
  profiles = [],
  loadingProfiles = false,
  selectedProfileIds = [],
  onProfileIdsChange,
  hideFormatOptions = false,
  isImageContent = false,
  schedule,
  collapsible = true,
  defaultOpen = true,
  open,
  onOpenChange,
  afterCaption,
  footer,
}: FacebookCaptionEditorProps) {
  const userInteractedRef = useRef(false);

  const isReelSelected =
    contentFormat.includes("reel") || contentFormat.includes("post");
  const isStorySelected = contentFormat.includes("story");

  const charLimit = FACEBOOK_CHAR_LIMITS[isReelSelected ? "reel" : "story"];
  const charCount = Array.from(caption).length;
  const isOverLimit = charLimit > 0 && charCount > charLimit;
  // const titleLimit = SOCIAL_MEDIA_LIMITS.facebook.titleLimit;
  // const titleCount = Array.from(title).length;
  // const isTitleOverLimit = titleCount > titleLimit;

  const handleToggleFormat = (format: "reel" | "post" | "story") => {
    if (contentFormat.includes(format)) {
      if (contentFormat.length > 1) {
        onFormatChange(contentFormat.filter((f) => f !== format));
      }
    } else {
      onFormatChange([...contentFormat, format]);
    }
  };

  const toggleProfile = (id: string) => {
    if (!onProfileIdsChange) return;
    userInteractedRef.current = true;
    const next = selectedProfileIds.includes(id)
      ? selectedProfileIds.filter((p) => p !== id)
      : [...selectedProfileIds, id];
    onProfileIdsChange(next);
  };

  useLayoutEffect(() => {
    if (loadingProfiles || profiles.length === 0) return;

    if (profiles.length === 1) {
      if (selectedProfileIds.length === 0) {
        onProfileIdsChange?.([profiles[0].id]);
      }
      return;
    }

    if (userInteractedRef.current) return;
    if (selectedProfileIds.length > 0) return;
    onProfileIdsChange?.([profiles[0].id]);
  }, [loadingProfiles, profiles, selectedProfileIds, onProfileIdsChange]);

  const profileIdsRef = useFieldRef("facebook.profileIds");
  const profileIdsError = useFieldError("facebook.profileIds");

  return (
    <CaptionEditorShell
      icon={facebookIcon}
      platformLabel="Facebook"
      collapsible={collapsible}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      footer={footer}
    >
      {loadingProfiles ? (
        <div className="flex items-center justify-center py-4">
          <Loader2 className="text-muted-foreground size-4 animate-spin" />
        </div>
      ) : profiles.length > 0 ? (
        <div ref={profileIdsRef} className="scroll-mt-4 space-y-2 rounded-md">
          <Label className="text-sm font-medium">Select Facebook Profile</Label>
          <div className="space-y-1">
            {profiles.map((profile) => {
              const isSelected = selectedProfileIds.includes(profile.id);
              const displayName = profile.name || "Unknown";

              return (
                <div
                  key={profile.id}
                  onClick={() => toggleProfile(profile.id)}
                  className={cn(
                    "flex items-center gap-3 rounded-md p-2",
                    "hover:bg-accent/50 cursor-pointer transition-colors",
                  )}
                >
                  <div className="relative size-10 shrink-0">
                    <Avatar className="size-10">
                      <AvatarImage
                        src={profile.avatar ?? undefined}
                        alt={displayName}
                      />
                      <AvatarFallback className="text-sm font-medium">
                        {displayName[0]?.toUpperCase() || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="ring-background absolute right-0 bottom-0 flex size-4 items-center justify-center rounded-full ring-2">
                      <img
                        src={resolveIconSrc(facebookIcon)}
                        alt="Facebook"
                        className="size-4"
                      />
                    </div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <p className="text-foreground truncate text-sm">
                        {displayName}
                      </p>
                      {profile.ownershipType && (
                        <ProfileOwnershipIndicator
                          ownershipType={profile.ownershipType}
                        />
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {isSelected ? (
                      <div
                        className={cn(
                          "bg-primary flex size-5 items-center justify-center rounded-full",
                        )}
                      >
                        <Check className="text-background size-3" />
                      </div>
                    ) : (
                      <div className="border-muted-foreground/30 size-5 rounded-full border-2" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {profiles.length > 1 && profileIdsError.message && (
            <p className="text-destructive text-xs">
              {profileIdsError.message}
            </p>
          )}
        </div>
      ) : null}

      {!hideFormatOptions && (
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <Checkbox
              id="facebook-reel"
              checked={
                isImageContent ? contentFormat.includes("post") : isReelSelected
              }
              onCheckedChange={() =>
                handleToggleFormat(isImageContent ? "post" : "reel")
              }
              dataTestId="facebook-reel-checkbox"
            />
            <Label
              htmlFor="facebook-reel"
              className="cursor-pointer text-sm font-medium"
            >
              {isImageContent ? "Post" : "Reel"}
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="facebook-story"
              checked={isStorySelected}
              onCheckedChange={() => handleToggleFormat("story")}
              dataTestId="facebook-story-checkbox"
            />
            <Label
              htmlFor="facebook-story"
              className="cursor-pointer text-sm font-medium"
            >
              Story
            </Label>
          </div>
        </div>
      )}

      {isStorySelected && (
        <Alert variant="default">
          <AlertCircle className="size-4" />
          <AlertTitle>Captions Not Supported</AlertTitle>
          <AlertDescription>
            Facebook Stories do not support captions.
          </AlertDescription>
        </Alert>
      )}

      {isReelSelected && (
        <div className="space-y-4">
          {/* {onTitleChange && (
            <div className="space-y-2">
              <Label htmlFor="facebook-title" className="text-sm font-medium">
                Title
              </Label>
              <div className="relative">
                <Input
                  id="facebook-title"
                  value={title}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="Enter title for Facebook"
                  disabled={isGenerating}
                  className={isTitleOverLimit ? "border-destructive" : ""}
                  dataTestId="facebook-title-input"
                />
                <div className="mt-1 flex items-center justify-end">
                  <span
                    className={cn(
                      "text-xs",
                      isTitleOverLimit
                        ? "text-destructive"
                        : "text-muted-foreground",
                    )}
                  >
                    {titleCount}/{titleLimit}
                  </span>
                </div>
              </div>
              {isTitleOverLimit && (
                <p className="text-destructive text-xs">
                  Title cannot exceed {titleLimit} characters
                </p>
              )}
            </div>
          )} */}

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="facebook-caption" className="text-sm font-medium">
                Caption
              </Label>
              {onGenerate && (
                <Button
                  dataTestId="generate-facebook-btn"
                  variant="ghost"
                  className="h-8 w-8"
                  onClick={onGenerate}
                  title="Generate title and caption with AI"
                  disabled={isGenerating}
                >
                  <AiIcon
                    className={cn(
                      "scale-150",
                      isGenerating ? "animate-pulse" : undefined,
                    )}
                  />
                </Button>
              )}
            </div>
            <div className="relative">
              <Textarea
                id="facebook-caption"
                value={caption}
                onChange={(e) => onCaptionChange(e.target.value)}
                placeholder="Enter caption for Facebook"
                disabled={isGenerating}
                className={cn(
                  "h-25 resize-none",
                  isOverLimit && "border-destructive",
                )}
                dataTestId="facebook-caption-input"
              />
              <div className="mt-1 flex items-center justify-end">
                <span
                  className={cn(
                    "text-xs",
                    isOverLimit ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {charCount}/{charLimit || "∞"}
                </span>
              </div>
            </div>
            {isOverLimit && (
              <p className="text-destructive text-xs">
                Caption cannot exceed {charLimit} characters
              </p>
            )}
          </div>
        </div>
      )}

      {afterCaption}

      {schedule && (
        <ScheduleSection
          {...schedule}
          idPrefix="facebook"
          platformId="FACEBOOK"
        />
      )}
    </CaptionEditorShell>
  );
}
