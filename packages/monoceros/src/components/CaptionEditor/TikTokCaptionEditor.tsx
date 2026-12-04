import type { ReactNode } from "react";
import tiktokIcon from "../../assets/images/tiktok.svg";
import { resolveIconSrc } from "../../helpers";
import { cn } from "../../lib/utils";

import type { PlatformAccount } from "../videoShare/types";
import type { ScheduleSectionProps } from "./ScheduleSection";
import type {
  TikTokCreatorCaps,
  TikTokPrivacyLevel,
  TikTokRestrictions,
  TikTokSettings,
} from "./types";
import { AiIcon } from "../../svgs/AiIcon";
import { Button } from "../Button";
import { Label } from "../Label";
import { Textarea } from "../TextArea";
import { CaptionEditorShell } from "./CaptionEditorShell";
import { PlatformAccountSelector } from "./PlatformAccountSelector";
import { ScheduleSection } from "./ScheduleSection";
import { SOCIAL_MEDIA_LIMITS } from "./social-media-limits";
import { getAccountCapabilitySummary } from "./tiktokCapabilities";
import { TikTokMultiAccountSettings } from "./TikTokMultiAccountSettings";
import { TikTokSettingsFields } from "./TikTokSettingsFields";

export interface TikTokCaptionEditorProps {
  caption: string;
  onCaptionChange: (value: string) => void;
  onGenerate?: () => void;
  isGenerating?: boolean;
  settings: TikTokSettings;
  perAccountSettings?: Record<string, TikTokSettings>;
  onPerAccountSettingsChange?: (
    linkId: string,
    patch: Partial<TikTokSettings>,
  ) => void;
  onPrivacyLevelChange: (level: TikTokPrivacyLevel | "") => void;
  onAllowCommentChange: (enabled: boolean) => void;
  onAllowDuetChange: (enabled: boolean) => void;
  onAllowStitchChange: (enabled: boolean) => void;
  onCommercialContentEnabledChange: (enabled: boolean) => void;
  onCommercialContentTypeChange: (
    type: import("./types").TikTokCommercialContentType | null,
  ) => void;
  isPhotoPost?: boolean;
  showPlatformSharingOptions?: boolean;
  restrictions?: TikTokRestrictions;
  capsByAccountId?: Record<string, TikTokCreatorCaps>;
  loadingCaps?: boolean;
  videoDurationSec?: number | null;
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

export function TikTokCaptionEditor({
  caption,
  onCaptionChange,
  onGenerate,
  isGenerating = false,
  settings,
  perAccountSettings = {},
  onPerAccountSettingsChange,
  onPrivacyLevelChange,
  onAllowCommentChange,
  onAllowDuetChange,
  onAllowStitchChange,
  onCommercialContentEnabledChange,
  onCommercialContentTypeChange,
  isPhotoPost = false,
  showPlatformSharingOptions = true,
  restrictions,
  capsByAccountId,
  loadingCaps = false,
  videoDurationSec,
  schedule,
  accounts = [],
  selectedLinkIds = [],
  onLinkIdsChange,
  collapsible = true,
  defaultOpen = true,
  open,
  onOpenChange,
  footer,
}: TikTokCaptionEditorProps) {
  const charLimit = SOCIAL_MEDIA_LIMITS.tiktok.captionLimit;
  const charCount = Array.from(caption).length;
  const isOverLimit = charCount > charLimit;
  const useCapabilityAwareFlow =
    capsByAccountId != null && Object.keys(capsByAccountId).length > 0;

  const legacyCaps: TikTokCreatorCaps[] = restrictions?.allowedPrivacyLevels
    ? [
        {
          accountId: "legacy",
          handle: "account",
          privacyOptions: restrictions.allowedPrivacyLevels,
          maxDurationSec: Number.POSITIVE_INFINITY,
          commentDisabled: restrictions.commentDisabled ?? false,
          duetDisabled: restrictions.duetDisabled ?? false,
          stitchDisabled: restrictions.stitchDisabled ?? false,
          isRateLimited: false,
        },
      ]
    : [];

  return (
    <CaptionEditorShell
      icon={tiktokIcon}
      platformLabel="TikTok"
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
          label="Select TikTok Account"
          fieldKey="tiktok.linkIds"
          loading={loadingCaps}
          badgeIcon={resolveIconSrc(tiktokIcon)}
          badgeAlt="TikTok"
          getSubtitle={
            useCapabilityAwareFlow && capsByAccountId
              ? (account, { isSelected, selectedLinkIds: selectedIds }) => {
                  const caps = capsByAccountId[account.linkId];
                  if (!caps) {
                    return { text: "Loading capabilities…" };
                  }
                  const contextCaps = selectedIds
                    .map((id) => capsByAccountId[id])
                    .filter((cap): cap is TikTokCreatorCaps => cap != null);
                  const summaryContext =
                    isSelected && contextCaps.length > 1 ? contextCaps : [caps];
                  const { hasRestriction, summary } =
                    getAccountCapabilitySummary(caps, summaryContext);
                  return {
                    text: summary,
                    tone: hasRestriction && isSelected ? "warning" : "default",
                  };
                }
              : undefined
          }
        />
      )}

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="tiktok-caption" className="text-sm font-medium">
            Caption
          </Label>
          {onGenerate && (
            <Button
              dataTestId="generate-tiktok-btn"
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
            id="tiktok-caption"
            value={caption}
            onChange={(e) => onCaptionChange(e.target.value)}
            placeholder="Enter caption for TikTok"
            disabled={isGenerating}
            className={cn(
              "h-25 resize-none",
              isOverLimit && "border-destructive",
            )}
            dataTestId="tiktok-caption-input"
          />
          <div className="mt-1 flex items-center justify-end">
            <span
              className={cn(
                "text-xs",
                isOverLimit ? "text-destructive" : "text-muted-foreground",
              )}
            >
              {charCount}/{charLimit}
            </span>
          </div>
        </div>
        {isOverLimit && (
          <p className="text-destructive text-xs">
            Caption cannot exceed {charLimit} characters
          </p>
        )}
      </div>

      {schedule && (
        <ScheduleSection {...schedule} idPrefix="tiktok" platformId="TIKTOK" />
      )}

      {showPlatformSharingOptions && (
        <>
          {useCapabilityAwareFlow ? (
            <TikTokMultiAccountSettings
              accounts={accounts}
              capsByAccountId={capsByAccountId}
              loadingCaps={loadingCaps}
              selectedLinkIds={selectedLinkIds}
              sharedSettings={settings}
              perAccountSettings={perAccountSettings}
              onPerAccountSettingsChange={
                onPerAccountSettingsChange ?? (() => {})
              }
              videoDurationSec={videoDurationSec}
              isPhotoPost={isPhotoPost}
            />
          ) : (
            <TikTokSettingsFields
              settings={settings}
              selectedCaps={legacyCaps}
              mergedMode
              isPhotoPost={isPhotoPost}
              onPrivacyLevelChange={onPrivacyLevelChange}
              onAllowCommentChange={onAllowCommentChange}
              onAllowDuetChange={onAllowDuetChange}
              onAllowStitchChange={onAllowStitchChange}
              onCommercialContentEnabledChange={
                onCommercialContentEnabledChange
              }
              onCommercialContentTypeChange={onCommercialContentTypeChange}
            />
          )}
        </>
      )}
    </CaptionEditorShell>
  );
}
