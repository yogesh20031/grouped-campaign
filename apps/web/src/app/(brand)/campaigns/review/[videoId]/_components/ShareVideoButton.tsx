"use client";

import { Share2 } from "lucide-react";
import { useState } from "react";

import type { TikTokCreatorCaps, VideoShareSubmitVideo } from "@gc/ui";
import { AVAILABLE_SOCIAL_PLATFORMS, Button, VideoShare } from "@gc/ui";

import { shareVideoAction } from "../actions";
import { toSharePosts } from "../_lib/share-posts";

type ShareVideoButtonProps = { videoId: string; brandName: string };

// Posting is mocked, so every platform shows one connected demo account named after the brand.
export function ShareVideoButton({ videoId, brandName }: ShareVideoButtonProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const accounts = demoAccounts(brandName);

  const onSubmit = async (videos: VideoShareSubmitVideo[]) => {
    const posts = videos.flatMap(toSharePosts);
    setIsSubmitting(true);
    const result = await shareVideoAction(videoId, { posts });
    setIsSubmitting(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setMessage("");
    setOpen(false);
  };

  return (
    <VideoShare
      videos={[{ videoId }]}
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Button variant="outline" className="rounded-full" dataTestId="share-video">
          <Share2 className="size-4" aria-hidden />
          Share
        </Button>
      }
      connectedPlatforms={accounts.connected}
      platformAccounts={accounts.platformAccounts}
      facebook={{ profiles: accounts.facebookProfiles }}
      tiktok={{ capsByAccountId: accounts.tiktokCaps }}
      previewProfiles={accounts.previewProfiles}
      isSubmitting={isSubmitting}
      submitLabel="Share"
      onSubmit={onSubmit}
      title="Share to socials"
      footerNote={
        message && (
          <span className="text-destructive text-sm" role="alert">
            {message}
          </span>
        )
      }
    />
  );
}

function demoAccounts(brandName: string) {
  const handle = brandName.toLowerCase().replace(/[^a-z0-9]+/g, "") || "yourbrand";
  const linkId = (platform: string) => `demo-${platform.toLowerCase()}`;
  const tiktokCaps: Record<string, TikTokCreatorCaps> = {
    [linkId("TIKTOK")]: {
      accountId: linkId("TIKTOK"),
      handle,
      privacyOptions: ["PUBLIC_TO_EVERYONE", "MUTUAL_FOLLOW_FRIENDS", "SELF_ONLY"],
      maxDurationSec: 600,
      commentDisabled: false,
      duetDisabled: false,
      stitchDisabled: false,
      isRateLimited: false,
    },
  };
  return {
    connected: AVAILABLE_SOCIAL_PLATFORMS.map((platform) => ({
      isActive: true,
      platform: platform.id,
      thirdPartyId: linkId(platform.id),
      userName: handle,
    })),
    platformAccounts: Object.fromEntries(
      ["INSTAGRAM", "TIKTOK", "YOUTUBE"].map((platform) => [
        platform,
        [{ linkId: linkId(platform), userName: handle }],
      ]),
    ),
    facebookProfiles: [{ id: linkId("FACEBOOK"), name: brandName }],
    tiktokCaps,
    previewProfiles: Object.fromEntries(
      AVAILABLE_SOCIAL_PLATFORMS.map((platform) => [platform.id, { userName: handle }]),
    ),
  };
}
