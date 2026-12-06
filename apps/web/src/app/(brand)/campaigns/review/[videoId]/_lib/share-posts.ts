import { SHARE_PLATFORMS } from "@gc/shared";
import type { SharePlatform, ShareVideoInput } from "@gc/shared";
import type { VideoShareSubmitVideo } from "@gc/ui";

type Post = ShareVideoInput["posts"][number];

const isSharePlatform = (id: string): id is SharePlatform =>
  SHARE_PLATFORMS.some((platform) => platform === id);

export function toSharePosts(video: VideoShareSubmitVideo): Post[] {
  const { state } = video;
  const postFor = (platform: SharePlatform): Post => {
    switch (platform) {
      case "INSTAGRAM":
        return {
          platform,
          shareType: state.instagram.contentFormat.join(","),
          caption: state.instagram.caption,
        };
      case "FACEBOOK":
        return {
          platform,
          shareType: state.facebook.contentFormat.join(","),
          title: state.facebook.title,
          caption: state.facebook.caption,
        };
      case "TIKTOK":
        return { platform, caption: state.tiktok.caption };
      case "YOUTUBE":
        return { platform, title: state.youtube.title, caption: state.youtube.description };
    }
  };
  return state.selectedPlatforms.filter(isSharePlatform).map(postFor);
}

export const PLATFORM_LABELS: Record<string, string> = {
  INSTAGRAM: "Instagram",
  TIKTOK: "TikTok",
  YOUTUBE: "YouTube",
  FACEBOOK: "Facebook",
};
