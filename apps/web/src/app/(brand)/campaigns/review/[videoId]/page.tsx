import dayjs from "dayjs";
import { ArrowLeft, Clock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { videoReviewResponseSchema } from "@gc/shared";
import { Avatar, AvatarFallback, AvatarImage, Badge, Card, Title, VideoPlayer } from "@gc/ui";

import { SimulateOthersPayButton } from "@/components/demo/SimulateOthersPayButton";
import { apiFetch } from "@/lib/api";
import { isDemoMode } from "@/lib/demo";
import { requireBrand } from "@/lib/session";

import { BrandApprovals } from "./_components/BrandApprovals";
import { ReviewActions } from "./_components/ReviewActions";
import { ReviewAlerts } from "./_components/ReviewAlerts";
import { RevisionHistory } from "./_components/RevisionHistory";
import { VideoSpecifications } from "./_components/VideoSpecifications";
import { REVIEW_STATUS } from "./_lib/review-display";

type ReviewPageProps = { params: Promise<{ videoId: string }> };

// Merope's campaign video review screen: player and decisions on the left, details on the right.
export default async function VideoReviewPage({ params }: ReviewPageProps) {
  const { business } = await requireBrand();
  const { videoId } = await params;
  const result = await apiFetch(`/videos/${videoId}/review`, { schema: videoReviewResponseSchema });
  if (!result.ok) {
    if (result.status === 404 || result.status === 400) notFound();
    return <p className="text-destructive py-12 text-center">{result.message}</p>;
  }
  const { video } = result.data;
  const status = REVIEW_STATUS[video.status];

  return (
    <div className="space-y-6 py-6">
      <Link
        href={`/campaigns/overview/${video.campaignId}/content`}
        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-sm"
      >
        <ArrowLeft className="size-4" aria-hidden />
        {video.campaignName || "Campaign"} content
      </Link>
      <Title
        variant="page"
        title={video.fileName || "Untitled Video"}
        description={
          <span className="flex flex-wrap items-center gap-2">
            {video.submittedAt && (
              <span className="inline-flex items-center gap-1">
                <Clock className="size-4" aria-hidden />
                {dayjs(video.submittedAt).format("MMM DD, YYYY h:mm A")}
              </span>
            )}
            <span aria-hidden>|</span>
            <span>Version {video.version}</span>
            <span aria-hidden>|</span>
            <Badge variant={status.variant} data-testid="review-status">
              {status.label}
            </Badge>
          </span>
        }
      />

      {/* Stacked until there is room for two columns: in a one-column grid the player's built-in h-full
          stretches to the whole column and covers the buttons under it. */}
      <div className="flex flex-col gap-6 @5xl:grid @5xl:grid-cols-10">
        <div className="space-y-4 @5xl:col-span-7">
          <VideoPlayer
            src={video.playbackUrl}
            className="aspect-video h-auto w-full overflow-hidden rounded-3xl"
            playerClassName="object-contain"
            dataTestId="review-player"
          />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CreatorRow name={video.creatorName} avatarUrl={video.creatorAvatarUrl} />
            <ReviewActions video={video} brandName={business.name} />
          </div>
          <ReviewAlerts video={video} />
          <section className="mt-6 space-y-2">
            <h3 className="text-lg font-semibold">Description</h3>
            <p className="text-muted-foreground text-sm whitespace-pre-line">
              {video.description || "No description was provided."}
            </p>
          </section>
          <RevisionHistory revisions={video.revisionHistory} />
        </div>

        <aside className="@5xl:col-span-3">
          <Card className="space-y-6 p-6 @5xl:sticky @5xl:top-20">
            <BrandApprovals video={video} />
            {isDemoMode &&
              video.brandReviews.some((review) => !review.isYou && review.status !== "PAID") && (
                <SimulateOthersPayButton videoId={video.id} />
              )}
            <VideoSpecifications
              src={video.playbackUrl}
              mimeType={video.mimeType}
              sizeBytes={video.sizeBytes}
            />
          </Card>
        </aside>
      </div>
    </div>
  );
}

function CreatorRow({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar className="size-12">
        {avatarUrl && <AvatarImage src={avatarUrl} alt={name} />}
        <AvatarFallback>{name[0]?.toUpperCase() ?? "?"}</AvatarFallback>
      </Avatar>
      <div>
        <h3 className="font-semibold">{name || "Unknown Creator"}</h3>
        <p className="text-muted-foreground text-sm">Creator</p>
      </div>
    </div>
  );
}
