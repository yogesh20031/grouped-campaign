import { ContentOwnershipType, UsageDurationType } from "@/gql/enums";
import { SelectCard } from "@gc/ui";
import { cn } from "@gc/ui";
import { CheckCircle2 } from "lucide-react";

import type { UsageRight } from "../types";
import { FillDetailsBadge } from "../fill-details-badge";

export function ContentUsageCard({ usageRight }: { usageRight?: UsageRight | null }) {
  const { contentOwnershipType, usageDurationType, businessUsageRightTypes } = usageRight ?? {
    contentOwnershipType: ContentOwnershipType.NONE,
    usageDurationType: UsageDurationType.NONE,
    businessUsageRightTypes: [],
  };

  const hasUsageRight = (businessUsageRightTypes?.length ?? 0) > 0;

  const hasAnyUsageRight =
    contentOwnershipType !== ContentOwnershipType.NONE ||
    usageDurationType !== UsageDurationType.NONE ||
    hasUsageRight;
  const hasCompleteUsageRights =
    contentOwnershipType !== ContentOwnershipType.NONE &&
    usageDurationType !== UsageDurationType.NONE &&
    hasUsageRight;
  const showMissingDetailsWarning = !hasCompleteUsageRights && hasAnyUsageRight;
  return (
    <div className="relative">
      <SelectCard
        title="Configure Your Content Usage and Rights"
        icon={CheckCircle2}
        selected={hasCompleteUsageRights}
        showCheckIcon={!showMissingDetailsWarning}
        variant={hasCompleteUsageRights ? "primary" : "default"}
        className={cn("scale-100 cursor-pointer transition-all duration-300")}
      />
      {showMissingDetailsWarning ? <FillDetailsBadge /> : null}
    </div>
  );
}
