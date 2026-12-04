import type { ContentFormat } from "../CaptionEditor";
import type { LinkedPlatform, PlatformConfig } from "../PlatformSelector";
import type { SocialPostLayout } from "../SocialPostPhone";
import { SocialPostPhone } from "../SocialPostPhone";

const FALLBACK_CAPTION =
  "Your caption will appear here as you prepare the video for publishing.";
const FALLBACK_TITLE = "Your video title";

export type PlatformPreviewData =
  | {
      platformId: "INSTAGRAM";
      contentFormat: ContentFormat[];
      caption: string;
      shareAsPost: boolean;
    }
  | {
      platformId: "FACEBOOK";
      contentFormat: ContentFormat[];
      caption: string;
    }
  | {
      platformId: "TIKTOK";
      caption: string;
    }
  | {
      platformId: "YOUTUBE";
      title: string;
      description: string;
    };

export interface CarouselMediaItem {
  thumbnailUrl?: string | null;
}

type VideoSharePreviewProps = {
  platform?: PlatformConfig;
  account?: LinkedPlatform;
  profile?: VideoSharePreviewProfile;
  thumbnailUrl?: string | null;
  carouselItems?: CarouselMediaItem[];
} & PlatformPreviewData;

export interface VideoSharePreviewProfile {
  userName?: string | null;
  displayName?: string | null;
  avatar?: string | null;
}

/** "post" without "reel" is a feed post; anything else a vertical Reel. */
const isFeedPost = (formats: ContentFormat[]) =>
  formats.includes("post") && !formats.includes("reel");

const layoutFor = (props: PlatformPreviewData): SocialPostLayout => {
  switch (props.platformId) {
    case "INSTAGRAM":
      return isFeedPost(props.contentFormat) ? "instagram-feed" : "reels";
    case "FACEBOOK":
      return isFeedPost(props.contentFormat)
        ? "facebook-post"
        : "facebook-reel";
    case "TIKTOK":
      return "tiktok";
    case "YOUTUBE":
      return "shorts";
  }
};

export function VideoSharePreview(props: VideoSharePreviewProps) {
  const { platform, account, profile, thumbnailUrl, carouselItems } = props;
  const handle = profile?.userName || account?.userName || null;
  const name =
    profile?.displayName || handle || platform?.name || "Veel Creator";
  const slides =
    carouselItems && carouselItems.length > 1
      ? carouselItems.map((item) => ({ posterUrl: item.thumbnailUrl }))
      : [{ posterUrl: thumbnailUrl }];

  return (
    <SocialPostPhone
      layout={layoutFor(props)}
      name={name}
      handle={handle}
      avatarUrl={profile?.avatar || account?.avatarUrl}
      caption={
        props.platformId === "YOUTUBE"
          ? props.description.trim() || undefined
          : props.caption.trim() || FALLBACK_CAPTION
      }
      title={
        props.platformId === "YOUTUBE"
          ? props.title.trim() || FALLBACK_TITLE
          : null
      }
      when="Just now"
      slides={slides}
      className="mx-auto w-full max-w-[240px]"
    />
  );
}
