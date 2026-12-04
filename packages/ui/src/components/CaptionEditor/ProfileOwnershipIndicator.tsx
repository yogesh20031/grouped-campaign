import { UserRound, Users } from "lucide-react";

import type { ThirdPartyOwnershipType } from "./types";
import { Tooltip, TooltipContent, TooltipTrigger } from "../Tooltips";

export function ProfileOwnershipIndicator({
  ownershipType,
}: {
  ownershipType: ThirdPartyOwnershipType;
}) {
  const isOwner = ownershipType === "OWNER";
  const label = isOwner ? "Owner" : "Shared to me";
  const Icon = isOwner ? UserRound : Users;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          className="text-muted-foreground hover:text-foreground inline-flex shrink-0"
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <Icon className="size-3.5" aria-label={label} />
        </span>
      </TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  );
}
