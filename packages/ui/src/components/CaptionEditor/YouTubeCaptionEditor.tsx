import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { YouTube } from "../../svgs/socials/Youtube";

import type { PlatformAccount } from "../videoShare/types";
import type { ScheduleSectionProps } from "./ScheduleSection";
import { AiIcon } from "../../svgs/AiIcon";
import { Button } from "../Button";
import { Input } from "../Input";
import { Label } from "../Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../Select";
import { Textarea } from "../TextArea";
import { useFieldError, useFieldRef } from "../videoShare/validation";
import { CaptionEditorShell } from "./CaptionEditorShell";
import { PlatformAccountSelector } from "./PlatformAccountSelector";
import { ScheduleSection } from "./ScheduleSection";
import { SOCIAL_MEDIA_LIMITS } from "./social-media-limits";

export type YoutubePrivacyLevel = "PUBLIC" | "PRIVATE" | "UNLISTED";

export interface YouTubeCaptionEditorProps {
  title: string;
  description: string;
  privacyLevel?: YoutubePrivacyLevel;
  onTitleChange: (value: string) => void;
  onDescriptionChange: (value: string) => void;
  onPrivacyLevelChange?: (level: YoutubePrivacyLevel) => void;
  onGenerate?: () => void;
  isGenerating?: boolean;
  schedule?: ScheduleSectionProps;
  accounts?: PlatformAccount[];
  selectedLinkIds?: string[];
  onLinkIdsChange?: (ids: string[]) => void;
  collapsible?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  footer?: ReactNode;
}

export function YouTubeCaptionEditor({
  title,
  description,
  privacyLevel,
  onTitleChange,
  onDescriptionChange,
  onPrivacyLevelChange,
  onGenerate,
  isGenerating = false,
  schedule,
  accounts = [],
  selectedLinkIds = [],
  onLinkIdsChange,
  collapsible = true,
  defaultOpen = true,
  open,
  onOpenChange,
  footer,
}: YouTubeCaptionEditorProps) {
  const titleLimit = SOCIAL_MEDIA_LIMITS.youtube.titleLimit;
  const descriptionLimit = SOCIAL_MEDIA_LIMITS.youtube.descriptionLimit;

  const titleCount = Array.from(title).length;
  const descriptionCount = Array.from(description).length;

  const isTitleOverLimit = titleCount > titleLimit;
  const isDescriptionOverLimit = descriptionCount > descriptionLimit;

  const titleRef = useFieldRef("youtube.title");
  const titleError = useFieldError("youtube.title");

  return (
    <CaptionEditorShell
      icon={<YouTube className="size-5" />}
      platformLabel="YouTube"
      collapsible={collapsible}
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={onOpenChange}
      footer={footer}
    >
      {accounts.length > 0 && (
        <PlatformAccountSelector
          accounts={accounts}
          selectedLinkIds={selectedLinkIds}
          onLinkIdsChange={onLinkIdsChange}
          label="Select YouTube Account"
          fieldKey="youtube.linkIds"
        />
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="youtube-title" className="text-sm font-medium">
            Title
          </Label>
          {onGenerate && (
            <Button
              dataTestId="generate-youtube-btn"
              variant="ghost"
              className="h-8 w-8"
              onClick={onGenerate}
              title="Generate title and description with AI"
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
          <Input
            id="youtube-title"
            ref={titleRef}
            aria-invalid={titleError.invalid || undefined}
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="Enter video title"
            disabled={isGenerating}
            className={cn(
              isTitleOverLimit && "border-destructive",
              titleError.invalid && "ring-destructive ring-2",
            )}
            dataTestId="youtube-title-input"
          />
          <div className="mt-1 flex items-center justify-end">
            <span
              className={cn(
                "text-xs",
                isTitleOverLimit ? "text-destructive" : "text-muted-foreground",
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
        {titleError.message && !isTitleOverLimit && (
          <p className="text-destructive text-xs">{titleError.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="youtube-description" className="text-sm font-medium">
          Description
        </Label>
        <div className="relative">
          <Textarea
            id="youtube-description"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder="Enter video description"
            disabled={isGenerating}
            className={cn(
              "h-30 resize-none",
              isDescriptionOverLimit && "border-destructive",
            )}
            dataTestId="youtube-description-input"
          />
        </div>
        {isDescriptionOverLimit && (
          <p className="text-destructive text-xs">
            Description cannot exceed {descriptionLimit} characters
          </p>
        )}
      </div>

      {/* Privacy Level Selector — only shown when props are provided */}
      {privacyLevel !== undefined && onPrivacyLevelChange && (
        <div className="space-y-2">
          <Label htmlFor="youtube-privacy" className="text-sm font-medium">
            Visibility
          </Label>
          <Select
            value={privacyLevel}
            onValueChange={(value) =>
              onPrivacyLevelChange(value as YoutubePrivacyLevel)
            }
            dataTestId="youtube-privacy-select-wrapper"
          >
            <SelectTrigger
              id="youtube-privacy"
              dataTestId="youtube-privacy-select"
            >
              <SelectValue
                placeholder="Select visibility"
                dataTestId="youtube-privacy-value"
              />
            </SelectTrigger>
            <SelectContent dataTestId="youtube-privacy-content">
              <SelectItem
                value="PUBLIC"
                dataTestId="youtube-privacy-option-PUBLIC"
              >
                Public
              </SelectItem>
              <SelectItem
                value="UNLISTED"
                dataTestId="youtube-privacy-option-UNLISTED"
              >
                Unlisted
              </SelectItem>
              <SelectItem
                value="PRIVATE"
                dataTestId="youtube-privacy-option-PRIVATE"
              >
                Private
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {schedule && (
        <ScheduleSection
          {...schedule}
          idPrefix="youtube"
          platformId="YOUTUBE"
        />
      )}
    </CaptionEditorShell>
  );
}
