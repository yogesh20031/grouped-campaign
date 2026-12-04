"use client";

import { Award, Palette, Video } from "lucide-react";
import { motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";

import { CampaignBrandRole, formatCents } from "@gc/shared";
import type { CampaignSummary } from "@gc/shared";
import {
  Badge,
  Card,
  CardHeader,
  CardTitle,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@gc/ui";

import {
  campaignDateLine,
  campaignHref,
  campaignTitle,
  campaignTypeLabel,
  isDraft,
  statusBadgeOf,
} from "../_lib/campaign-display";
import { CampaignAvatars } from "./CampaignAvatars";
import { CampaignCardMenu } from "./CampaignCardMenu";
import { CardIconTile } from "./CardIconTile";

const SLIDE = { duration: 0.5, ease: [0.4, 0.0, 0.2, 1] } as const;
const FADE = { duration: 0.3, ease: [0.4, 0.0, 0.2, 1] } as const;

export function CampaignCard({ campaign }: { campaign: CampaignSummary }) {
  const [isHovered, setIsHovered] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const badge = statusBadgeOf(campaign.status);
  const title = campaignTitle(campaign.name);
  const dateLine = campaignDateLine(campaign);
  const hasMenu = isDraft(campaign) && campaign.role === CampaignBrandRole.ORGANIZER;
  const isMenuShown = isHovered || isMenuOpen;

  return (
    <Card
      className="group h-full gap-3 px-3 py-4 transition-transform duration-300 ease-in-out hover:-translate-y-2 sm:gap-6 sm:px-6"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      data-testid={`campaign-card-${campaign.id}`}
    >
      <CardHeader className="relative flex flex-row items-start gap-2 overflow-hidden px-0 pt-0">
        <Link
          href={campaignHref(campaign)}
          className="flex min-w-0 flex-1 flex-col gap-2 text-base font-medium"
        >
          <Tooltip>
            <TooltipTrigger asChild>
              <CardTitle className="text-foreground min-w-0 truncate px-0 text-base leading-5 font-medium whitespace-nowrap">
                {title}
              </CardTitle>
            </TooltipTrigger>
            <TooltipContent>{title}</TooltipContent>
          </Tooltip>
          {dateLine && (
            <span className="text-muted-foreground text-xs font-normal">{dateLine}</span>
          )}
        </Link>
        <div className="relative flex shrink-0 items-start justify-end gap-1">
          <motion.div
            animate={{ x: hasMenu && isMenuShown ? "-80%" : "0%" }}
            transition={SLIDE}
            className="ml-10 shrink-0"
          >
            <Badge variant={badge.variant} className="shadow-none">
              {badge.label}
            </Badge>
          </motion.div>
          {hasMenu && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: isMenuShown ? 1 : 0, scale: isMenuShown ? 1 : 0.8 }}
              transition={FADE}
              className="absolute top-1/2 right-0 -translate-y-1/2 rounded-full p-1"
            >
              <CampaignCardMenu
                campaignId={campaign.id}
                title={title}
                onOpenChange={setIsMenuOpen}
              />
            </motion.div>
          )}
        </div>
      </CardHeader>

      <Link href={campaignHref(campaign)} className="block">
        <div className="flex min-w-0 items-center justify-between">
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex min-w-0 flex-1 items-center gap-1">
                <CardIconTile icon={Palette} />
                <p className="text-foreground min-w-0 flex-1 truncate text-xs font-medium whitespace-nowrap">
                  {campaignTypeLabel(campaign)}
                </p>
              </div>
            </TooltipTrigger>
            <TooltipContent>Campaign Type</TooltipContent>
          </Tooltip>

          <div className="flex shrink-0 items-center gap-4">
            {campaign.totalFeeCents > 0 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1">
                    <CardIconTile icon={Award} />
                    <p className="text-foreground text-xs font-medium">
                      {formatCents(campaign.totalFeeCents)}
                    </p>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Rewards</TooltipContent>
              </Tooltip>
            )}
            {campaign.videoCount > 0 && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1">
                    <CardIconTile icon={Video} />
                    <p className="text-foreground text-xs font-medium">{campaign.videoCount}</p>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Videos</TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1 pt-1 pb-1 sm:pt-6 sm:pb-0">
          <p className="text-muted-foreground text-xs">
            {campaign.creatorCount > 0 ? "Creators" : "Waiting for creators"}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <CampaignAvatars creators={campaign.creators} total={campaign.creatorCount} />
            {campaign.isGrouped && (
              <Badge variant="outline">
                {campaign.role === CampaignBrandRole.ORGANIZER ? "Grouped" : "Invited"}
              </Badge>
            )}
          </div>
        </div>
      </Link>
    </Card>
  );
}
