"use client";

import { Plus } from "lucide-react";

import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@gc/ui";

import { createCampaignAction } from "@/app/(wizard)/onboarding/actions";

export function CreateCampaignFloatButton() {
  return (
    <form action={createCampaignAction} className="fixed right-6 bottom-6 z-20">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            type="submit"
            size="icon"
            className="size-14 rounded-full shadow-lg"
            aria-label="Create a campaign"
            dataTestId="create-campaign-button"
          >
            <Plus className="size-6" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Create a campaign</TooltipContent>
      </Tooltip>
    </form>
  );
}
