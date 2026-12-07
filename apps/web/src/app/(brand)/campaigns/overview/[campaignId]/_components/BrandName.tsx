import { Crown } from "lucide-react";

import { brandPlanName } from "@gc/shared";
import { Badge } from "@gc/ui";
import { cn } from "@gc/ui/utils";

type BrandNameProps = { name: string; planType: string };

// Brands on a paid plan stand out, since they're the ones who can share the videos to socials.
export function BrandName({ name, planType }: BrandNameProps) {
  const planName = brandPlanName(planType);

  return (
    <>
      <span className={cn("font-medium", planName && "text-primary")}>{name}</span>
      {planName && (
        <Badge variant="primarySoft" data-testid={`brand-plan-${name}`}>
          <Crown aria-hidden />
          {planName}
        </Badge>
      )}
    </>
  );
}
