import {
  CheckmarkCircle02Icon,
  Clock01Icon,
  FileEditIcon,
  Globe02Icon,
  LinkSquare02Icon,
  PackageIcon,
  SquareLock02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { HugeiconsIcon } from "@hugeicons/react";
import type { ReactNode } from "react";

import { formatCents, PROMOTION_TYPES } from "@gc/shared";
import type { CreatorJob } from "@gc/shared";

import { formatVideoQuality } from "@/helpers";
import {
  ownershipOptionOf,
  usageDurationLabel,
  usageRightLabel,
  videoDurationLabel,
  videoOrientationLabel,
  videoTypeLabel,
} from "@/helpers/campaignLabels";
import { pickEnum } from "@/helpers/pickEnum";
import { campaignProductMapping } from "@/merope/onboarding/campaign-basics/constants";

import {
  canAnswerJob,
  jobClosedNotice,
  jobStatusLabel,
  participationLabel,
  showsVideoSection,
} from "../_lib/job-display";
import { JobAnswerButtons } from "./JobAnswerButtons";
import { JobVideo } from "./JobVideo";

type CollabDetailProps = { job: CreatorJob; uploadsEnabled: boolean };

// Everything about one collab, in the order of Veel's Collab Detail screen, then what the creator can do.
export function CollabDetail({ job, uploadsEnabled }: CollabDetailProps) {
  const closedNotice = jobClosedNotice(job);

  return (
    <div className="divide-border/60 divide-y">
      <BrandSection job={job} />
      <CampaignSection job={job} />
      <VideoRequirementsSection job={job} />
      <RightsSection usage={job.usageRights} />
      <RewardSection rewardCents={job.rewardCents} />

      {(canAnswerJob(job) || showsVideoSection(job)) && (
        <section className="space-y-4 py-5">
          {canAnswerJob(job) && <JobAnswerButtons jobId={job.id} />}
          {showsVideoSection(job) && <JobVideo job={job} uploadsEnabled={uploadsEnabled} />}
        </section>
      )}

      {closedNotice && (
        <div
          role="status"
          className="border-destructive/40 bg-destructive/15 sticky bottom-0 space-y-0.5 rounded-xl border p-3"
        >
          <p className="text-xs font-semibold">{closedNotice.title}</p>
          <p className="text-muted-foreground text-[0.6875rem]">{closedNotice.message}</p>
        </div>
      )}
    </div>
  );
}

function BrandSection({ job }: { job: CreatorJob }) {
  const isPublic = job.participationType === "OPEN";
  return (
    <section className="flex items-start justify-between gap-3 pb-5">
      <div className="min-w-0 space-y-2">
        <p className="text-sm font-semibold">{job.brandNames.join(" + ")}</p>
        <div className="flex flex-wrap items-center gap-2">
          <Chip>
            <HugeiconsIcon icon={isPublic ? Globe02Icon : SquareLock02Icon} className="size-3" />
            {participationLabel(job.participationType)}
          </Chip>
          <span data-testid="job-status" className="text-primary text-xs font-medium">
            {jobStatusLabel(job.status)}
          </span>
        </div>
      </div>
      <span
        aria-hidden
        className="bg-primary text-primary-foreground flex size-12 shrink-0 items-center justify-center rounded-full text-xl font-medium"
      >
        {(job.brandNames[0] ?? job.campaignName).charAt(0).toUpperCase()}
      </span>
    </section>
  );
}

function CampaignSection({ job }: { job: CreatorJob }) {
  const promotion = pickEnum(job.promotionType, PROMOTION_TYPES);
  const promotionTitle = promotion && campaignProductMapping[promotion]?.title;
  const productUrl = job.promotionDetails?.productUrl;
  const productDescription = job.promotionDetails?.productDescription;

  return (
    <section className="space-y-3 py-5">
      <div className="space-y-1">
        <h2 className="text-sm font-semibold">{job.campaignName || "Untitled Campaign"}</h2>
        {job.description && (
          <p className="text-muted-foreground text-xs whitespace-pre-line">{job.description}</p>
        )}
      </div>
      {promotionTitle && (
        <DetailRow icon={PackageIcon} title="I'm promoting">
          <p className="text-muted-foreground text-xs">
            {[promotionTitle, productDescription].filter(Boolean).join(" · ")}
          </p>
          {productUrl && (
            <a
              href={productUrl}
              target="_blank"
              rel="noreferrer"
              className="text-primary flex max-w-full items-center gap-1 text-xs underline underline-offset-2"
            >
              <span className="truncate">{productUrl}</span>
              <HugeiconsIcon icon={LinkSquare02Icon} className="size-3.5 shrink-0" />
            </a>
          )}
        </DetailRow>
      )}
    </section>
  );
}

function VideoRequirementsSection({ job }: { job: CreatorJob }) {
  const { campaignVideoType, videoDurationType, videoOrientationType, videoQualityType } =
    job.videoRequirement;
  const specs = [
    videoDurationLabel(videoDurationType),
    videoOrientationLabel(videoOrientationType),
    videoQualityType ? formatVideoQuality(videoQualityType) : "",
  ].filter(Boolean);

  return (
    <section className="space-y-3 py-5">
      <SectionTitle>Video Requirements</SectionTitle>
      <div className="border-border/60 space-y-3 rounded-2xl border p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-2">
            <p className="text-sm font-semibold">Video 1</p>
            {specs.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {specs.map((spec) => (
                  <Chip key={spec}>{spec}</Chip>
                ))}
              </div>
            )}
          </div>
          <span className="text-muted-foreground text-xs">{videoTypeLabel(campaignVideoType)}</span>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold">Video content</p>
          {job.videoScripts.length === 0 && (
            <p className="text-muted-foreground text-xs">No script yet.</p>
          )}
          {job.videoScripts.map((host) => (
            <div key={host.brandName} className="bg-primary/10 space-y-0.5 rounded-xl p-3">
              {job.videoScripts.length > 1 && (
                <p className="text-muted-foreground text-[0.6875rem] font-medium">
                  {host.brandName}
                </p>
              )}
              <p className="text-xs whitespace-pre-line">{host.script}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RightsSection({ usage }: { usage: CreatorJob["usageRights"] }) {
  const ownership = ownershipOptionOf(usage.contentOwnershipType);
  const duration = usageDurationLabel(usage.usageDurationType);

  return (
    <section className="space-y-4 py-5">
      <SectionTitle>Rights & Usage</SectionTitle>
      <DetailRow icon={FileEditIcon} title="Content ownership">
        <p className="text-muted-foreground text-xs">
          {ownership ? `${ownership.title}: ${ownership.description}` : "Not set"}
        </p>
        {usage.businessUsageRightTypes.length > 0 && (
          <div className="space-y-1 pt-1">
            <p className="text-xs font-medium">Brand usage rights</p>
            <ul className="space-y-1">
              {usage.businessUsageRightTypes.map((right) => (
                <li key={right} className="text-muted-foreground flex items-center gap-1.5 text-xs">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="size-3.5" />
                  {usageRightLabel(right)}
                </li>
              ))}
            </ul>
          </div>
        )}
      </DetailRow>
      {duration && (
        <DetailRow icon={Clock01Icon} title="Usage Duration">
          <Chip>{duration}</Chip>
        </DetailRow>
      )}
    </section>
  );
}

function RewardSection({ rewardCents }: { rewardCents: number }) {
  return (
    <section className="space-y-3 py-5">
      <SectionTitle>Reward Details</SectionTitle>
      <div className="from-primary/25 border-border/60 space-y-2 rounded-2xl border bg-linear-to-b to-sky-500/10 p-5 text-center">
        <p className="text-muted-foreground text-xs">Cash Reward</p>
        <p className="text-xl font-semibold">
          {formatCents(rewardCents)}
          <span className="text-muted-foreground text-xs font-normal">/Video</span>
        </p>
        <Chip>x 1 video</Chip>
      </div>
    </section>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-sm font-semibold">{children}</h3>;
}

type DetailRowProps = { icon: IconSvgElement; title: string; children: ReactNode };

function DetailRow({ icon, title, children }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3">
      <HugeiconsIcon icon={icon} className="text-muted-foreground mt-0.5 size-4 shrink-0" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="text-xs font-medium">{title}</p>
        {children}
      </div>
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="bg-primary/10 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[0.6875rem]">
      {children}
    </span>
  );
}
