"use client";

import { User } from "lucide-react";

import type { CampaignSummary } from "@gc/shared";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@gc/ui";

const MAX_VISIBLE = 4;

type CampaignAvatarsProps = { creators: CampaignSummary["creators"]; total: number };

export function CampaignAvatars({ creators, total }: CampaignAvatarsProps) {
  if (creators.length === 0) return <div className="h-10" />;
  const hidden = total - MAX_VISIBLE;

  return (
    <div className="flex shrink-0 items-center">
      {creators.slice(0, MAX_VISIBLE).map((creator, index) => (
        <Tooltip key={`${creator.name}-${index}`}>
          <TooltipTrigger asChild>
            <Avatar className="ring-background ring-2 transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md">
              {creator.avatarUrl && (
                <AvatarImage
                  src={creator.avatarUrl}
                  className="object-cover"
                  alt={creator.name}
                  loading="lazy"
                />
              )}
              <AvatarFallback className="bg-primary/5 text-primary text-xs">
                {creator.name[0] ?? <User className="size-3" />}
              </AvatarFallback>
            </Avatar>
          </TooltipTrigger>
          <TooltipContent>{creator.name}</TooltipContent>
        </Tooltip>
      ))}
      {hidden > 0 && (
        <Avatar className="ring-background bg-muted text-sm font-medium ring-2 hover:shadow-md">
          <AvatarFallback className="bg-primary/5 text-xs font-medium">+{hidden}</AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}
