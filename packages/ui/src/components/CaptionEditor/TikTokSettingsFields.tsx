import { cn } from "../../lib/utils";
import { AlertCircle, Info } from "lucide-react";

import type {
  TikTokCommercialContentType,
  TikTokCreatorCaps,
  TikTokPrivacyLevel,
  TikTokSettings,
} from "./types";
import { Alert, AlertDescription } from "../Alert";
import { Checkbox } from "../Checkbox";
import { Label } from "../Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../Select";
import { Switch } from "../Switch";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltips";
import { useFieldError, useFieldRef } from "../videoShare/validation";
import {
  findExcludingAccounts,
  findFirstExcludingAccount,
  formatTikTokHandle,
  intersectPrivacy,
  isDisabledByAny,
} from "./tiktokCapabilities";

const PRIVACY_OPTIONS: { value: TikTokPrivacyLevel; label: string }[] = [
  { value: "PUBLIC_TO_EVERYONE", label: "Everyone" },
  { value: "MUTUAL_FOLLOW_FRIENDS", label: "Friends" },
  { value: "SELF_ONLY", label: "Only you" },
];

const DISCLOSE_DESCRIPTION =
  "Turn on to disclose that this video promotes goods or services in exchange for something of value. Your video could promote yourself, a third party, or both.";

const INTERACTION_LABELS = {
  commentDisabled: "Comment",
  duetDisabled: "Duet",
  stitchDisabled: "Stitch",
} as const;

export interface TikTokSettingsFieldsProps {
  settings: TikTokSettings;
  selectedCaps: TikTokCreatorCaps[];
  mergedMode?: boolean;
  isPhotoPost?: boolean;
  idPrefix?: string;
  privacyFieldKey?: string;
  commercialTypeFieldKey?: string;
  onPrivacyLevelChange: (level: TikTokPrivacyLevel | "") => void;
  onAllowCommentChange: (enabled: boolean) => void;
  onAllowDuetChange: (enabled: boolean) => void;
  onAllowStitchChange: (enabled: boolean) => void;
  onCommercialContentEnabledChange: (enabled: boolean) => void;
  onCommercialContentTypeChange: (
    type: TikTokCommercialContentType | null,
  ) => void;
}

export function TikTokSettingsFields({
  settings,
  selectedCaps,
  mergedMode = true,
  isPhotoPost = false,
  idPrefix = "tiktok",
  privacyFieldKey = "tiktok.privacyLevel",
  commercialTypeFieldKey = "tiktok.commercialContentType",
  onPrivacyLevelChange,
  onAllowCommentChange,
  onAllowDuetChange,
  onAllowStitchChange,
  onCommercialContentEnabledChange,
  onCommercialContentTypeChange,
}: TikTokSettingsFieldsProps) {
  const {
    privacyLevel,
    allowComment,
    allowDuet,
    allowStitch,
    commercialContentEnabled,
    commercialContentType,
  } = settings;

  const allowedPrivacyLevels = mergedMode
    ? intersectPrivacy(selectedCaps)
    : (selectedCaps[0]?.privacyOptions ?? []);

  const isBrandedContentSelected =
    commercialContentEnabled &&
    (commercialContentType === "brandedContent" ||
      commercialContentType === "both");
  const isPrivateSelected = privacyLevel === "SELF_ONLY";
  const shouldDisablePrivateOption = isBrandedContentSelected;
  const shouldDisableBrandedContent = isPrivateSelected;

  const isCommercialContentValid =
    !commercialContentEnabled || commercialContentType !== null;

  const privacyRef = useFieldRef(privacyFieldKey as "tiktok.privacyLevel");
  const privacyError = useFieldError(privacyFieldKey as "tiktok.privacyLevel");
  const commercialTypeRef = useFieldRef(
    commercialTypeFieldKey as "tiktok.commercialContentType",
  );
  const commercialTypeError = useFieldError(
    commercialTypeFieldKey as "tiktok.commercialContentType",
  );

  const renderInteractionDisabledNote = (
    key: "commentDisabled" | "duetDisabled" | "stitchDisabled",
  ) => {
    if (!mergedMode) {
      const cap = selectedCaps[0];
      if (!cap?.[key]) return null;
      return (
        <p className="text-muted-foreground text-xs">
          {INTERACTION_LABELS[key]} disabled — turned off in{" "}
          {formatTikTokHandle(cap.handle)}&apos;s app settings
        </p>
      );
    }

    if (!isDisabledByAny(selectedCaps, key)) return null;
    const excluding = findExcludingAccounts(selectedCaps, (c) => c[key]);
    const first = excluding[0];
    if (!first) return null;
    const suffix =
      excluding.length > 2
        ? ` and ${excluding.length - 1} others`
        : excluding.length === 2
          ? ` and ${formatTikTokHandle(excluding[1].handle)}`
          : "";

    return (
      <p className="text-muted-foreground text-xs">
        {INTERACTION_LABELS[key]} disabled — turned off in{" "}
        {formatTikTokHandle(first.handle)}
        {suffix}&apos;s app settings
      </p>
    );
  };

  const handleCommercialContentTypeChange = (
    type: "yourBrand" | "brandedContent",
  ) => {
    if (
      commercialContentType === type ||
      (commercialContentType === "both" && type === "yourBrand")
    ) {
      if (commercialContentType === "both") {
        onCommercialContentTypeChange("brandedContent");
      } else {
        onCommercialContentTypeChange(null);
      }
    } else if (commercialContentType === null) {
      onCommercialContentTypeChange(type);
    } else {
      onCommercialContentTypeChange("both");
    }

    if (type === "brandedContent" && privacyLevel === "SELF_ONLY") {
      onPrivacyLevelChange("PUBLIC_TO_EVERYONE");
    }
  };

  const handlePrivacyLevelChange = (level: TikTokPrivacyLevel) => {
    if (level === "SELF_ONLY" && isBrandedContentSelected) {
      onCommercialContentTypeChange(
        commercialContentType === "both" ? "yourBrand" : null,
      );
    }
    onPrivacyLevelChange(level);
  };

  const renderConsentMessage = () => {
    const showBrandedPolicy =
      commercialContentEnabled &&
      (commercialContentType === "brandedContent" ||
        commercialContentType === "both");

    return (
      <>
        By posting, you agree to our{" "}
        {showBrandedPolicy && (
          <>
            <a
              href="https://www.tiktok.com/legal/page/global/bc-policy/en"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary font-medium hover:underline"
            >
              Branded Content Policy
            </a>{" "}
            and{" "}
          </>
        )}
        <a
          href="https://www.tiktok.com/legal/page/global/music-usage-confirmation/en"
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary font-medium hover:underline"
        >
          Music Usage Confirmation
        </a>
        .
      </>
    );
  };

  const getCommercialContentLabel = () => {
    if (commercialContentType === "yourBrand") {
      return "Your photo/video will be labeled as 'Promotional content'";
    }
    if (
      commercialContentType === "brandedContent" ||
      commercialContentType === "both"
    ) {
      return "Your photo/video will be labeled as 'Paid partnership'";
    }
    return null;
  };

  const commentLocked = mergedMode
    ? isDisabledByAny(selectedCaps, "commentDisabled")
    : (selectedCaps[0]?.commentDisabled ?? false);
  const duetLocked = mergedMode
    ? isDisabledByAny(selectedCaps, "duetDisabled")
    : (selectedCaps[0]?.duetDisabled ?? false);
  const stitchLocked = mergedMode
    ? isDisabledByAny(selectedCaps, "stitchDisabled")
    : (selectedCaps[0]?.stitchDisabled ?? false);

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-privacy`} className="text-sm font-medium">
          Who can view this video?
        </Label>
        <Select
          dataTestId={`${idPrefix}-privacy-select`}
          value={privacyLevel || undefined}
          onValueChange={(value) =>
            handlePrivacyLevelChange(value as TikTokPrivacyLevel)
          }
        >
          <SelectTrigger
            id={`${idPrefix}-privacy`}
            ref={privacyRef}
            aria-invalid={privacyError.invalid || undefined}
            className={cn(
              !privacyLevel && "border-destructive",
              privacyError.invalid && "ring-destructive ring-2",
            )}
            dataTestId={`${idPrefix}-privacy-trigger`}
          >
            <SelectValue
              dataTestId={`${idPrefix}-privacy-value`}
              placeholder="Select privacy status"
            />
          </SelectTrigger>
          <SelectContent dataTestId={`${idPrefix}-privacy-content`}>
            {PRIVACY_OPTIONS.map((option) => {
              const isAllowed = allowedPrivacyLevels.includes(option.value);
              const isPrivateBlocked =
                shouldDisablePrivateOption && option.value === "SELF_ONLY";
              const excludingAccount =
                mergedMode && !isAllowed
                  ? findFirstExcludingAccount(
                      selectedCaps,
                      (c) => !c.privacyOptions.includes(option.value),
                    )
                  : undefined;

              const disabled = isPrivateBlocked || !isAllowed;
              const label = excludingAccount
                ? `${option.label} — unavailable for ${formatTikTokHandle(excludingAccount.handle)}`
                : option.label;

              const item = (
                <SelectItem
                  dataTestId={`${idPrefix}-privacy-${option.value.toLowerCase()}`}
                  key={option.value}
                  value={option.value}
                  disabled={disabled}
                >
                  {label}
                </SelectItem>
              );

              if (isPrivateBlocked) {
                return (
                  <Tooltip key={option.value}>
                    <TooltipTrigger asChild>
                      <div>{item}</div>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                      Branded content videos cannot be set to private
                    </TooltipContent>
                  </Tooltip>
                );
              }

              return item;
            })}
          </SelectContent>
        </Select>
        {mergedMode && selectedCaps.length > 1 && (
          <p className="text-muted-foreground text-xs">
            Only options available to every selected account are selectable.
          </p>
        )}
        {shouldDisablePrivateOption && isPrivateSelected && (
          <Alert variant="destructive" className="mt-2">
            <AlertCircle className="size-4" />
            <AlertDescription>
              Branded content visibility cannot be set to private.
            </AlertDescription>
          </Alert>
        )}
        {privacyError.message && (
          <p className="text-destructive text-xs">{privacyError.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label className="text-sm font-medium">Allow users to</Label>
        <div className="flex flex-wrap items-center gap-6 gap-x-6 gap-y-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Checkbox
                id={`${idPrefix}-comment`}
                checked={allowComment}
                disabled={commentLocked}
                onCheckedChange={(checked) =>
                  onAllowCommentChange(checked === true)
                }
                dataTestId={`${idPrefix}-allow-comment`}
              />
              <Label
                htmlFor={`${idPrefix}-comment`}
                className={cn(
                  "text-sm font-medium",
                  commentLocked
                    ? "cursor-not-allowed opacity-50"
                    : "cursor-pointer",
                )}
              >
                Comment
              </Label>
            </div>
            {renderInteractionDisabledNote("commentDisabled")}
          </div>
          {!isPhotoPost && (
            <>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`${idPrefix}-duet`}
                    checked={allowDuet}
                    disabled={duetLocked}
                    onCheckedChange={(checked) =>
                      onAllowDuetChange(checked === true)
                    }
                    dataTestId={`${idPrefix}-allow-duet`}
                  />
                  <Label
                    htmlFor={`${idPrefix}-duet`}
                    className={cn(
                      "text-sm font-medium",
                      duetLocked
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer",
                    )}
                  >
                    Duet
                  </Label>
                </div>
                {renderInteractionDisabledNote("duetDisabled")}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Checkbox
                    id={`${idPrefix}-stitch`}
                    checked={allowStitch}
                    disabled={stitchLocked}
                    onCheckedChange={(checked) =>
                      onAllowStitchChange(checked === true)
                    }
                    dataTestId={`${idPrefix}-allow-stitch`}
                  />
                  <Label
                    htmlFor={`${idPrefix}-stitch`}
                    className={cn(
                      "text-sm font-medium",
                      stitchLocked
                        ? "cursor-not-allowed opacity-50"
                        : "cursor-pointer",
                    )}
                  >
                    Stitch
                  </Label>
                </div>
                {renderInteractionDisabledNote("stitchDisabled")}
              </div>
            </>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Label
            htmlFor={`${idPrefix}-commercial-content`}
            className="cursor-pointer text-sm font-medium"
          >
            Disclose video content
          </Label>
          <Switch
            id={`${idPrefix}-commercial-content`}
            checked={commercialContentEnabled}
            onCheckedChange={(checked) =>
              onCommercialContentEnabledChange(checked === true)
            }
            dataTestId={`${idPrefix}-commercial-content-toggle`}
          />
        </div>

        {commercialContentEnabled && getCommercialContentLabel() && (
          <Alert>
            <Info className="size-4" />
            <AlertDescription>{getCommercialContentLabel()}</AlertDescription>
          </Alert>
        )}

        <p className="text-muted-foreground text-xs">{DISCLOSE_DESCRIPTION}</p>

        {commercialContentEnabled && (
          <div
            ref={commercialTypeRef}
            aria-invalid={commercialTypeError.invalid || undefined}
            className="space-y-3"
          >
            <div className="space-y-1 border-t pt-3">
              <div className="flex items-center justify-between gap-3">
                <Label
                  htmlFor={`${idPrefix}-your-brand`}
                  className="cursor-pointer text-sm font-medium"
                >
                  Your brand
                </Label>
                <Checkbox
                  id={`${idPrefix}-your-brand`}
                  checked={
                    commercialContentType === "yourBrand" ||
                    commercialContentType === "both"
                  }
                  onCheckedChange={() =>
                    handleCommercialContentTypeChange("yourBrand")
                  }
                  dataTestId={`${idPrefix}-your-brand`}
                />
              </div>
              <p className="text-muted-foreground text-xs">
                You are promoting yourself or your own business. This video will
                be classified as Brand Organic.
              </p>
            </div>

            <div className="space-y-1 border-t pt-3">
              <div className="flex items-center justify-between gap-3">
                <Label
                  htmlFor={`${idPrefix}-branded-content`}
                  className={cn(
                    "text-sm font-medium",
                    shouldDisableBrandedContent
                      ? "cursor-not-allowed opacity-50"
                      : "cursor-pointer",
                  )}
                >
                  Branded content
                </Label>
                <Checkbox
                  id={`${idPrefix}-branded-content`}
                  checked={
                    commercialContentType === "brandedContent" ||
                    commercialContentType === "both"
                  }
                  disabled={shouldDisableBrandedContent}
                  onCheckedChange={() =>
                    handleCommercialContentTypeChange("brandedContent")
                  }
                  dataTestId={`${idPrefix}-branded-content`}
                />
              </div>
              <p className="text-muted-foreground text-xs">
                You are promoting another brand or a third party. This video
                will be classified as Branded Content.
              </p>
            </div>

            {shouldDisableBrandedContent && (
              <Alert variant="destructive">
                <AlertCircle className="size-4" />
                <AlertDescription>
                  Branded content visibility cannot be set to private.
                </AlertDescription>
              </Alert>
            )}

            {!isCommercialContentValid && (
              <Alert variant="destructive">
                <Info className="size-4" />
                <AlertDescription>
                  You need to indicate if your TikTok content promotes yourself,
                  a third party, or both
                </AlertDescription>
              </Alert>
            )}
          </div>
        )}
      </div>

      <p className="text-muted-foreground text-xs">{renderConsentMessage()}</p>
    </>
  );
}
