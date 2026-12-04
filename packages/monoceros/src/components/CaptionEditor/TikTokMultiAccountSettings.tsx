import { useEffect } from "react";
import { cn } from "../../lib/utils";
import { Loader2 } from "lucide-react";

import type { PlatformAccount } from "../videoShare/types";
import type {
  TikTokCommercialContentType,
  TikTokCreatorCaps,
  TikTokSettings,
} from "./types";
import { Alert, AlertDescription } from "../Alert";
import { useFieldError, useFieldRef } from "../videoShare/validation";
import {
  coerceSettingsForCaps,
  formatTikTokHandle,
} from "./tiktokCapabilities";
import { TikTokSettingsFields } from "./TikTokSettingsFields";

export interface TikTokMultiAccountSettingsProps {
  accounts: PlatformAccount[];
  capsByAccountId: Record<string, TikTokCreatorCaps>;
  loadingCaps?: boolean;
  selectedLinkIds: string[];
  sharedSettings: TikTokSettings;
  perAccountSettings: Record<string, TikTokSettings>;
  onPerAccountSettingsChange: (
    linkId: string,
    patch: Partial<TikTokSettings>,
  ) => void;
  videoDurationSec?: number | null;
  isPhotoPost?: boolean;
}

export function TikTokMultiAccountSettings({
  accounts,
  capsByAccountId,
  loadingCaps = false,
  selectedLinkIds,
  sharedSettings,
  perAccountSettings,
  onPerAccountSettingsChange,
  videoDurationSec,
  isPhotoPost = false,
}: TikTokMultiAccountSettingsProps) {
  const selectedCaps = selectedLinkIds
    .map((id) => capsByAccountId[id])
    .filter((cap): cap is TikTokCreatorCaps => cap != null);

  const hasCapsForAllSelected =
    selectedLinkIds.length > 0 &&
    selectedLinkIds.every((id) => capsByAccountId[id] != null);

  const durationFieldRef = useFieldRef("tiktok.duration");
  const durationError = useFieldError("tiktok.duration");

  const rateLimitedAccounts = selectedCaps.filter((c) => c.isRateLimited);
  const rateLimitFieldRef = useFieldRef("tiktok.rateLimit");
  const rateLimitError = useFieldError("tiktok.rateLimit");

  useEffect(() => {
    for (const linkId of selectedLinkIds) {
      const caps = capsByAccountId[linkId];
      if (!caps || perAccountSettings[linkId]) continue;
      onPerAccountSettingsChange(
        linkId,
        coerceSettingsForCaps(sharedSettings, caps),
      );
    }
  }, [
    selectedLinkIds,
    capsByAccountId,
    perAccountSettings,
    onPerAccountSettingsChange,
    sharedSettings,
  ]);

  const getDurationError = (): string | null => {
    if (videoDurationSec == null || selectedCaps.length === 0) return null;

    for (const cap of selectedCaps) {
      if (videoDurationSec > cap.maxDurationSec) {
        return `Video exceeds ${cap.maxDurationSec}s limit for ${formatTikTokHandle(cap.handle)}`;
      }
    }
    return null;
  };

  const durationMessage = durationError.message ?? getDurationError();

  const renderPerAccountCard = (linkId: string) => {
    const account = accounts.find((a) => a.linkId === linkId);
    const caps = capsByAccountId[linkId];
    if (!account || !caps) return null;

    const settings =
      perAccountSettings[linkId] ?? coerceSettingsForCaps(sharedSettings, caps);

    return (
      <div
        key={linkId}
        className="border-border space-y-4 rounded-lg border p-4"
      >
        <p className="text-sm font-medium">
          {formatTikTokHandle(account.userName)}
        </p>
        <TikTokSettingsFields
          settings={settings}
          selectedCaps={[caps]}
          mergedMode={false}
          isPhotoPost={isPhotoPost}
          idPrefix={`tiktok-${linkId}`}
          privacyFieldKey={`tiktok.perAccount.${linkId}.privacyLevel`}
          commercialTypeFieldKey={`tiktok.perAccount.${linkId}.commercialContentType`}
          onPrivacyLevelChange={(level) =>
            onPerAccountSettingsChange(linkId, { privacyLevel: level })
          }
          onAllowCommentChange={(allowComment) =>
            onPerAccountSettingsChange(linkId, { allowComment })
          }
          onAllowDuetChange={(allowDuet) =>
            onPerAccountSettingsChange(linkId, { allowDuet })
          }
          onAllowStitchChange={(allowStitch) =>
            onPerAccountSettingsChange(linkId, { allowStitch })
          }
          onCommercialContentEnabledChange={(commercialContentEnabled) =>
            onPerAccountSettingsChange(linkId, { commercialContentEnabled })
          }
          onCommercialContentTypeChange={(
            commercialContentType: TikTokCommercialContentType | null,
          ) => onPerAccountSettingsChange(linkId, { commercialContentType })}
        />
      </div>
    );
  };

  if (loadingCaps || !hasCapsForAllSelected) {
    return (
      <div className="flex items-center justify-center py-6">
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      </div>
    );
  }

  if (selectedLinkIds.length === 0) return null;

  return (
    <div className="space-y-4">
      {rateLimitedAccounts.length > 0 && (
        <div ref={rateLimitFieldRef}>
          <Alert variant="destructive">
            <AlertDescription>
              {rateLimitedAccounts
                .map((c) => formatTikTokHandle(c.handle))
                .join(", ")}{" "}
              {rateLimitedAccounts.length === 1 ? "is" : "are"} currently
              rate-limited and cannot post.
            </AlertDescription>
          </Alert>
          {rateLimitError.message && (
            <p className="text-destructive mt-1 text-xs">
              {rateLimitError.message}
            </p>
          )}
        </div>
      )}

      <div className="space-y-3">
        {selectedLinkIds.map(renderPerAccountCard)}
      </div>

      {durationMessage && (
        <div ref={durationFieldRef}>
          <p className={cn("text-destructive text-xs")}>{durationMessage}</p>
        </div>
      )}
    </div>
  );
}
