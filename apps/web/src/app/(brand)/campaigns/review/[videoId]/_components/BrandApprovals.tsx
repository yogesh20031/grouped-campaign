import type { VideoReview } from "@gc/shared";
import { Badge } from "@gc/ui";

import { REVIEW_STATUS } from "../_lib/review-display";

// In a grouped campaign the creator is paid only once every brand has approved and paid.
export function BrandApprovals({ video }: { video: VideoReview }) {
  if (video.brandReviews.length < 2) return null;
  return (
    <section className="space-y-3" aria-label="Brand approvals">
      <h3 className="font-semibold">Brand approvals</h3>
      <ul className="space-y-2">
        {video.brandReviews.map((brand) => (
          <li key={brand.brandName} className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate">
              {brand.brandName}
              {brand.isYou && <span className="text-muted-foreground"> (you)</span>}
            </span>
            <Badge variant={REVIEW_STATUS[brand.status].variant}>
              {REVIEW_STATUS[brand.status].label}
            </Badge>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground text-xs">
        {video.creatorPaid
          ? "Every brand has paid, so the creator has been paid."
          : "The creator is paid once every brand has approved and paid."}
      </p>
    </section>
  );
}
