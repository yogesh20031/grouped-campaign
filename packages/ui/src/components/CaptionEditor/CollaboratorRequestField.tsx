import { useId, useState } from "react";
import { cn } from "../../lib/utils";
import { AnimatePresence, motion } from "motion/react";

import type {
  VideoShareCollaboratorAccount,
  VideoShareCollaboratorMode,
} from "../videoShare/types";
import { Avatar, AvatarFallback, AvatarImage } from "../Avatar";
import { Button } from "../Button";
import { Checkbox } from "../Checkbox";
import { Input } from "../Input";
import { Label } from "../Label";
import { Popover, PopoverAnchor, PopoverContent } from "../Popover";
import { normalizeCollaboratorIdentifier } from "../videoShare/types";
import { ProfileOwnershipIndicator } from "./ProfileOwnershipIndicator";

export interface CollaboratorRequestFieldProps {
  mode: VideoShareCollaboratorMode;
  platformId: string;
  enabled: boolean;
  identifiers: string[];
  onEnabledChange: (enabled: boolean) => void;
  onIdentifiersChange: (identifiers: string[]) => void;
  accounts?: VideoShareCollaboratorAccount[];
  defaultIdentifier?: string;
  onRequestConnect?: (platformId: string) => void;
  dataTestId?: string;
}

const COPY: Record<
  VideoShareCollaboratorMode,
  { label: string; description: string }
> = {
  toggle: {
    label: "Request collaborator on this post",
    description:
      "The counterpart account is invited to co-own the post, so it shows on both profiles and shares its likes and views.",
  },
  accounts: {
    label: "Ask the creator to add you as a collaborator",
    description:
      "The creator gets an invite when they publish. The post then shows on both profiles and shares its likes and views.",
  },
  handle: {
    label: "Request collaborator on this post",
    description:
      "The account you name is invited to co-own the post, so it shows on both profiles and shares its likes and views.",
  },
};

const HANDLE_FIELD_COPY: Record<
  string,
  { label: string; placeholder: string }
> = {
  INSTAGRAM: {
    label: "Collaborator account",
    placeholder: "@collaboratoraccount",
  },
  FACEBOOK: {
    label: "Collaborator Page ID",
    placeholder: "934986209707297",
  },
};

const DEFAULT_HANDLE_FIELD_COPY = {
  label: "Collaborator account",
  placeholder: "@collaboratoraccount",
};

const PLATFORM_LABELS: Record<string, string> = {
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
};

function getSelectableAccounts(
  accounts: VideoShareCollaboratorAccount[],
): VideoShareCollaboratorAccount[] {
  return accounts.filter((account) => account.identifier.trim().length > 0);
}

export function CollaboratorRequestField({
  mode,
  platformId,
  enabled,
  identifiers,
  onEnabledChange,
  onIdentifiersChange,
  accounts = [],
  defaultIdentifier,
  onRequestConnect,
  dataTestId = "collaborator-request",
}: CollaboratorRequestFieldProps) {
  const checkboxId = useId();
  const inputId = useId();
  const [isConnectPopoverOpen, setIsConnectPopoverOpen] = useState(false);
  const copy = COPY[mode];
  const handleCopy = HANDLE_FIELD_COPY[platformId] ?? DEFAULT_HANDLE_FIELD_COPY;
  const platformLabel = PLATFORM_LABELS[platformId] ?? platformId;
  const selectableAccounts = getSelectableAccounts(accounts);

  const handleEnabledChange = (next: boolean) => {
    if (next && mode === "accounts" && selectableAccounts.length === 0) {
      setIsConnectPopoverOpen(true);
      return;
    }
    onEnabledChange(next);
    if (
      next &&
      mode === "handle" &&
      identifiers.length === 0 &&
      defaultIdentifier
    ) {
      onIdentifiersChange([defaultIdentifier]);
    }
  };

  const toggleAccount = (account: VideoShareCollaboratorAccount) => {
    onIdentifiersChange(
      identifiers.includes(account.identifier)
        ? identifiers.filter((item) => item !== account.identifier)
        : [...identifiers, account.identifier],
    );
  };

  return (
    <div className="space-y-3" data-testid={dataTestId}>
      <Popover
        open={isConnectPopoverOpen}
        onOpenChange={setIsConnectPopoverOpen}
      >
        <div className="flex items-start gap-3">
          <PopoverAnchor asChild>
            <Checkbox
              id={checkboxId}
              checked={enabled}
              onCheckedChange={(checked) =>
                handleEnabledChange(checked === true)
              }
              dataTestId={`${dataTestId}-checkbox`}
              className="mt-0.5"
            />
          </PopoverAnchor>
          <div className="space-y-1">
            <Label htmlFor={checkboxId} className="text-sm font-medium">
              {copy.label}
            </Label>
            <p className="text-muted-foreground text-xs">{copy.description}</p>
          </div>
        </div>

        <PopoverContent
          align="start"
          className="w-80 space-y-3"
          data-testid={`${dataTestId}-connect-popover`}
        >
          <div className="space-y-1">
            <p className="text-sm font-medium">
              Connect your {platformLabel} account
            </p>
            <p className="text-muted-foreground text-xs">
              You don&apos;t have a {platformLabel} account connected yet.
            </p>
          </div>
          {onRequestConnect && (
            <Button
              size="sm"
              className="w-full"
              dataTestId={`${dataTestId}-connect-confirm`}
              onClick={() => {
                onRequestConnect(platformId);
                setIsConnectPopoverOpen(false);
              }}
            >
              Connect {platformLabel}
            </Button>
          )}
        </PopoverContent>
      </Popover>

      <AnimatePresence initial={false}>
        {enabled && mode !== "toggle" && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            {mode === "handle" ? (
              <div className="space-y-2 pl-7">
                <Label htmlFor={inputId} className="text-sm font-medium">
                  {handleCopy.label}
                </Label>
                <Input
                  id={inputId}
                  value={identifiers[0] ?? ""}
                  onChange={(event) => {
                    const value = normalizeCollaboratorIdentifier(
                      event.target.value,
                    );
                    onIdentifiersChange(value ? [value] : []);
                  }}
                  placeholder={handleCopy.placeholder}
                  dataTestId={`${dataTestId}-handle-input`}
                />
              </div>
            ) : (
              <CollaboratorAccountList
                accounts={accounts}
                identifiers={identifiers}
                onToggle={toggleAccount}
                dataTestId={dataTestId}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface CollaboratorAccountListProps {
  accounts: VideoShareCollaboratorAccount[];
  identifiers: string[];
  onToggle: (account: VideoShareCollaboratorAccount) => void;
  dataTestId: string;
}

function CollaboratorAccountList({
  accounts,
  identifiers,
  onToggle,
  dataTestId,
}: CollaboratorAccountListProps) {
  const selectableAccounts = getSelectableAccounts(accounts);

  if (selectableAccounts.length === 0) {
    return (
      <p className="text-muted-foreground pl-7 text-xs">
        Connect an account to request it as a collaborator.
      </p>
    );
  }

  return (
    <div className="space-y-2 pl-7">
      <Label className="text-sm font-medium">
        Which account should the creator add?
      </Label>
      <div className="space-y-1">
        {selectableAccounts.map((account) => {
          const isSelected = identifiers.includes(account.identifier);

          return (
            <label
              key={account.identifier}
              className={cn(
                "flex items-center gap-3 rounded-md p-2",
                "hover:bg-accent/50 cursor-pointer transition-colors",
              )}
              data-testid={`${dataTestId}-account-${account.identifier}`}
            >
              <Avatar className="size-8 shrink-0">
                <AvatarImage
                  src={account.avatarUrl ?? undefined}
                  alt={account.label}
                />
                <AvatarFallback className="text-xs font-medium">
                  {account.label.replace(/^@/, "")[0]?.toUpperCase() || "?"}
                </AvatarFallback>
              </Avatar>

              <div className="flex min-w-0 flex-1 items-center gap-1.5">
                <p className="text-foreground truncate text-sm">
                  {account.label}
                </p>
                {account.ownershipType && (
                  <ProfileOwnershipIndicator
                    ownershipType={account.ownershipType}
                  />
                )}
              </div>

              <Checkbox
                variant="circular"
                checked={isSelected}
                onCheckedChange={() => onToggle(account)}
                aria-label={account.label}
                dataTestId={`${dataTestId}-account-${account.identifier}-checkbox`}
                className="shrink-0"
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
