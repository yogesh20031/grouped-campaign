import type { ReactNode } from "react";
import instagramIcon from "../../assets/images/instagram.svg";
import { resolveIconSrc } from "../../helpers";
import { cn } from "../../lib/utils";
import { AlertCircle } from "lucide-react";

import type { PlatformAccount } from "../videoShare/types";
import type { ScheduleSectionProps } from "./ScheduleSection";
import type { ContentFormat } from "./types";
import { AiIcon } from "../../svgs/AiIcon";
import { Alert, AlertDescription, AlertTitle } from "../Alert";
import { Button } from "../Button";
import { Checkbox } from "../Checkbox";
import { Label } from "../Label";
import { Switch } from "../Switch";
import { Textarea } from "../TextArea";
import { CaptionEditorShell } from "./CaptionEditorShell";
import { PlatformAccountSelector } from "./PlatformAccountSelector";
import { ScheduleSection } from "./ScheduleSection";
import { getHashtagsLimit, INSTAGRAM_CHAR_LIMITS } from "./social-media-limits";

export interface InstagramCaptionEditorProps {
  contentFormat: ContentFormat[];
  caption: string;
  onFormatChange: (format: ContentFormat[]) => void;
  onCaptionChange: (value: string) => void;
  onGenerate?: () => void;
  isGenerating?: boolean;
  shareAsPost?: boolean;
  onShareAsPostChange?: (value: boolean) => void;
  /** Hide the Reel/Post/Story picker entirely (e.g. carousel share). */
  hideFormatOptions?: boolean;
  /** Content is an image — offer Post instead of Reel. */
  isImageContent?: boolean;
  schedule?: ScheduleSectionProps;
  accounts?: PlatformAccount[];
  selectedLinkIds?: string[];
  onLinkIdsChange?: (ids: string[]) => void;
  collapsible?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  afterCaption?: ReactNode;
  footer?: ReactNode;
}

export function InstagramCaptionEditor({
  contentFormat,
  caption,
  onFormatChange,
  onCaptionChange,
  onGenerate,
  isGenerating = false,
  shareAsPost = false,
  onShareAsPostChange,
  hideFormatOptions = false,
  isImageContent = false,
  schedule,
  accounts = [],
  selectedLinkIds = [],
  onLinkIdsChange,
  collapsible = true,
  defaultOpen = true,
  open,
  onOpenChange,
  afterCaption,
  footer,
}: InstagramCaptionEditorProps) {
  const isReelSelected =
    contentFormat.includes("reel") || contentFormat.includes("post");
  const isStorySelected = contentFormat.includes("story");

  const charLimit = INSTAGRAM_CHAR_LIMITS[isReelSelected ? "reel" : "story"];
  const hashtagsLimit = getHashtagsLimit("instagram");
  const charCount = Array.from(caption).length;
  const isOverLimit = charLimit > 0 && charCount > charLimit;

  const captionHashtags = caption.match(/#\w+/g) || [];
  const hashtagCount = captionHashtags.length;
  const isOverHashtagLimit =
    hashtagsLimit !== null && hashtagCount > hashtagsLimit;

  const handleToggleFormat = (format: "reel" | "post" | "story") => {
    if (contentFormat.includes(format)) {
      if (contentFormat.length > 1) {
        onFormatChange(contentFormat.filter((f) => f !== format));
      }
    } else {
      onFormatChange([...contentFormat, format]);
    }
  };

  return (
    <CaptionEditorShell
      icon={instagramIcon}
      platformLabel="Instagram"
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
          label="Select Instagram Account"
          fieldKey="instagram.linkIds"
          badgeIcon={resolveIconSrc(instagramIcon)}
          badgeAlt="Instagram"
        />
      )}

      {!hideFormatOptions && (
        <div className="flex gap-6">
          <div className="flex items-center gap-2">
            <Checkbox
              id="instagram-reel"
              checked={
                isImageContent ? contentFormat.includes("post") : isReelSelected
              }
              onCheckedChange={() =>
                handleToggleFormat(isImageContent ? "post" : "reel")
              }
              dataTestId="instagram-reel-checkbox"
            />
            <Label
              htmlFor="instagram-reel"
              className="cursor-pointer text-sm font-medium"
            >
              {isImageContent ? "Post" : "Reel"}
            </Label>
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              id="instagram-story"
              checked={isStorySelected}
              onCheckedChange={() => handleToggleFormat("story")}
              dataTestId="instagram-story-checkbox"
            />
            <Label
              htmlFor="instagram-story"
              className="cursor-pointer text-sm font-medium"
            >
              Story
            </Label>
          </div>
        </div>
      )}

      {!hideFormatOptions &&
        !isImageContent &&
        isReelSelected &&
        onShareAsPostChange && (
          <div className="bg-secondary flex items-center gap-2 rounded-lg p-2">
            <Switch
              id="share-as-post"
              checked={shareAsPost}
              onCheckedChange={onShareAsPostChange}
              dataTestId="share-as-post-toggle"
            />
            <Label htmlFor="share-as-post" className="text-sm">
              Share as post
            </Label>
          </div>
        )}

      {isStorySelected && (
        <Alert variant="default">
          <AlertCircle className="size-4" />
          <AlertTitle>Captions Not Supported</AlertTitle>
          <AlertDescription>
            Instagram Stories do not support captions.
          </AlertDescription>
        </Alert>
      )}

      {isReelSelected && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="instagram-caption" className="text-sm font-medium">
              Caption
            </Label>
            {onGenerate && (
              <Button
                dataTestId="generate-caption-btn"
                variant="ghost"
                className="h-8 w-8"
                onClick={onGenerate}
                title="Generate caption with AI"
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
              id="instagram-caption"
              value={caption}
              onChange={(e) => onCaptionChange(e.target.value)}
              placeholder="Enter caption or generate with AI"
              disabled={isGenerating}
              className={cn(
                "h-25 resize-none shadow-none",
                (isOverLimit || isOverHashtagLimit) && "border-destructive",
              )}
              dataTestId="caption-input-instagram"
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
        </div>
      )}
      {afterCaption}

      {schedule && (
        <ScheduleSection
          {...schedule}
          idPrefix="instagram"
          platformId="INSTAGRAM"
        />
      )}
    </CaptionEditorShell>
  );
}
