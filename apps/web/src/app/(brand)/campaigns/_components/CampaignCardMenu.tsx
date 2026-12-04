"use client";

import { MoreVertical } from "lucide-react";
import { useState, useTransition } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@gc/ui";

import { deleteCampaignAction } from "../actions";

type CampaignCardMenuProps = {
  campaignId: string;
  title: string;
  onOpenChange?: (isOpen: boolean) => void;
};

// Merope's draft menu without Duplicate, Share and Move, which this app doesn't have yet.
export function CampaignCardMenu({ campaignId, title, onOpenChange }: CampaignCardMenuProps) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [error, setError] = useState("");
  const [isDeleting, startDelete] = useTransition();

  const handleDelete = () =>
    startDelete(async () => {
      const result = await deleteCampaignAction(campaignId);
      if (result.ok) {
        setIsConfirmOpen(false);
        return;
      }
      setError(result.message || "Failed to delete campaign");
    });

  return (
    <>
      <DropdownMenu onOpenChange={onOpenChange} dataTestId={`campaign-menu-root-${campaignId}`}>
        <DropdownMenuTrigger asChild dataTestId={`campaign-menu-trigger-${campaignId}`}>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Campaign actions"
            dataTestId={`campaign-menu-${campaignId}`}
          >
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" dataTestId={`campaign-menu-content-${campaignId}`}>
          <DropdownMenuLabel className="max-w-48 truncate">{title}</DropdownMenuLabel>
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setIsConfirmOpen(true)}
            dataTestId={`delete-campaign-${campaignId}`}
          >
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={isConfirmOpen} onOpenChange={setIsConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Campaign</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this campaign? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {error && (
            <p className="text-destructive text-sm" role="alert">
              {error}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDelete}
              dataTestId="confirm-delete-campaign"
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
