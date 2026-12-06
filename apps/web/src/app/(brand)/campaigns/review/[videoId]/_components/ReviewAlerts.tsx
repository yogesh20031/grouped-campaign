import dayjs from "dayjs";
import { CircleAlert, RefreshCw, Share2, XCircle } from "lucide-react";

import type { VideoReview } from "@gc/shared";
import { Alert, AlertDescription, AlertTitle } from "@gc/ui";

import { PLATFORM_LABELS } from "../_lib/share-posts";

export function ReviewAlerts({ video }: { video: VideoReview }) {
  return (
    <div className="space-y-3 empty:hidden">
      {video.canPay && (
        <Alert variant="warning" data-testid="payment-required">
          <CircleAlert aria-hidden />
          <AlertTitle>Payment required</AlertTitle>
          <AlertDescription>
            Complete the payment to download this video. The creator is paid once every brand in the
            campaign has paid its share.
          </AlertDescription>
        </Alert>
      )}
      {video.status === "REVISION" && (
        <Alert variant="warning">
          <RefreshCw aria-hidden />
          <AlertTitle>Revision Requested</AlertTitle>
          <AlertDescription>
            A revision has been requested for this video. Please wait for the creator to submit an
            updated version.
          </AlertDescription>
        </Alert>
      )}
      {video.shares.length > 0 && (
        <Alert variant="success" data-testid="video-shares">
          <Share2 aria-hidden />
          <AlertTitle>Shared to socials</AlertTitle>
          <AlertDescription>
            <ul>
              {video.shares.map((share) => (
                <li key={share.id}>
                  {PLATFORM_LABELS[share.platform] ?? share.platform}
                  {share.shareType && ` · ${share.shareType}`} ·{" "}
                  {dayjs(share.postedAt).format("MMM DD, YYYY h:mm A")}
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}
      {video.rejection && (
        <Alert variant="destructive" data-testid="video-rejected">
          <XCircle aria-hidden />
          <AlertTitle>Rejected by {video.rejection.brandName}</AlertTitle>
          <AlertDescription>
            <p>{video.rejection.reasons.join(", ")}</p>
            {video.rejection.message && <p>{video.rejection.message}</p>}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
