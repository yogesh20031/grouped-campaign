import { useLayoutEffect, useRef } from "react";
import { cn } from "../../lib/utils";
import { AlertTriangle, Check, Loader2 } from "lucide-react";

import type { PlatformAccount } from "../videoShare/types";
import type { FieldKey } from "../videoShare/validation";
import { Avatar, AvatarFallback, AvatarImage } from "../Avatar";
import { Label } from "../Label";
import { useFieldError, useFieldRef } from "../videoShare/validation";
import { ProfileOwnershipIndicator } from "./ProfileOwnershipIndicator";

export type PlatformAccountSubtitle = {
  text: string;
  tone?: "default" | "warning";
};

export interface PlatformAccountSelectorProps {
  accounts: PlatformAccount[];
  selectedLinkIds: string[];
  onLinkIdsChange?: (ids: string[]) => void;
  loading?: boolean;
  label: string;
  fieldKey: FieldKey;
  badgeIcon?: string;
  badgeAlt?: string;
  getSubtitle?: (
    account: PlatformAccount,
    context: { isSelected: boolean; selectedLinkIds: string[] },
  ) => PlatformAccountSubtitle | null;
}

function formatHandle(userName: string | null | undefined): string {
  const displayName = userName || "Unknown";
  return displayName.startsWith("@")
    ? displayName
    : `@${displayName.toLowerCase().replace(/\s+/g, "")}`;
}

export function PlatformAccountSelector({
  accounts,
  selectedLinkIds,
  onLinkIdsChange,
  loading = false,
  label,
  fieldKey,
  badgeIcon,
  badgeAlt,
  getSubtitle,
}: PlatformAccountSelectorProps) {
  const userInteractedRef = useRef(false);

  const toggleAccount = (linkId: string) => {
    if (!onLinkIdsChange) return;
    userInteractedRef.current = true;
    const next = selectedLinkIds.includes(linkId)
      ? selectedLinkIds.filter((id) => id !== linkId)
      : [...selectedLinkIds, linkId];
    onLinkIdsChange(next);
  };

  useLayoutEffect(() => {
    if (loading || accounts.length === 0) return;

    if (accounts.length === 1) {
      if (selectedLinkIds.length === 0) {
        onLinkIdsChange?.([accounts[0].linkId]);
      }
      return;
    }

    if (userInteractedRef.current) return;
    if (selectedLinkIds.length > 0) return;
    onLinkIdsChange?.([accounts[0].linkId]);
  }, [loading, accounts, selectedLinkIds, onLinkIdsChange]);

  const fieldRef = useFieldRef(fieldKey);
  const fieldError = useFieldError(fieldKey);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <Loader2 className="text-muted-foreground size-4 animate-spin" />
      </div>
    );
  }

  if (accounts.length === 0) return null;

  return (
    <div ref={fieldRef} className="scroll-mt-4 space-y-2 rounded-md">
      <Label className="text-sm font-medium">{label}</Label>
      <div className="space-y-1">
        {accounts.map((account) => {
          const isSelected = selectedLinkIds.includes(account.linkId);
          const displayName = account.userName || "Unknown";
          const handle = formatHandle(account.userName);
          const subtitle = getSubtitle?.(account, {
            isSelected,
            selectedLinkIds,
          });
          const showWarning = subtitle?.tone === "warning" && isSelected;

          return (
            <div
              key={account.linkId}
              onClick={() => toggleAccount(account.linkId)}
              className={cn(
                "flex items-center gap-3 rounded-md p-2",
                "hover:bg-accent/50 cursor-pointer transition-colors",
              )}
            >
              <div className="relative size-10 shrink-0">
                <Avatar
                  className={cn(
                    "size-10",
                    showWarning && "ring-warning ring-2",
                  )}
                >
                  <AvatarImage
                    src={account.avatarUrl ?? undefined}
                    alt={displayName}
                  />
                  <AvatarFallback
                    className={cn(
                      "text-sm font-medium",
                      showWarning && "bg-warning/15 text-warning",
                    )}
                  >
                    {displayName[0]?.toUpperCase() || "?"}
                  </AvatarFallback>
                </Avatar>
                {badgeIcon && (
                  <div className="ring-background absolute right-0 bottom-0 flex size-4 items-center justify-center rounded-full ring-2">
                    <img
                      src={badgeIcon}
                      alt={badgeAlt ?? ""}
                      className="size-4"
                    />
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <p className="text-foreground truncate text-sm">{handle}</p>
                  {account.ownershipType && (
                    <ProfileOwnershipIndicator
                      ownershipType={account.ownershipType}
                    />
                  )}
                </div>
                {subtitle && (
                  <p
                    className={cn(
                      "mt-0.5 flex items-center gap-1 text-xs",
                      showWarning ? "text-warning" : "text-muted-foreground",
                    )}
                  >
                    {showWarning && (
                      <AlertTriangle className="size-3 shrink-0" />
                    )}
                    <span className="truncate">{subtitle.text}</span>
                  </p>
                )}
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
      {fieldError.message && (
        <p className="text-destructive text-xs">{fieldError.message}</p>
      )}
    </div>
  );
}
