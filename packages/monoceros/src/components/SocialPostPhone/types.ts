import type { MotionValue } from "motion/react";
import type { ReactNode } from "react";

export type SocialPostLayout =
  | "tiktok"
  | "reels"
  | "instagram-feed"
  | "shorts"
  | "facebook-post"
  | "facebook-reel";

/** Already formatted ("12.4K"); leave out what you don't have. */
export interface SocialPostStats {
  likes?: string;
  comments?: string;
  saves?: string;
  shares?: string;
  reposts?: string;
}

export interface SocialPostSlide {
  posterUrl?: string | null;
  /** Played muted and looping; the poster shows until it can. */
  videoUrl?: string | null;
}

export type SocialPostAvatarRenderer = (props: {
  size: number;
  square?: boolean;
}) => ReactNode;

export interface SocialPostContent {
  layout: SocialPostLayout;
  /** The account's display name ("Paws & Co"); Facebook prints this. */
  name: string;
  /** The account's username, without "@"; apps that print one use it. */
  handle?: string | null;
  avatarUrl?: string | null;
  /** Replaces the default avatar (the picture, else the name's initial). */
  renderAvatar?: SocialPostAvatarRenderer;
  /**
   * A string gets each app's styling for its hashtags, mentions and links,
   * where they stand; a node is printed as it is.
   */
  caption?: ReactNode;
  /** YouTube's title; Shorts prints it in place of the caption. */
  title?: string | null;
  /** When it went or goes out, worded for a feed ("Oct 10 at 3:00 PM"). */
  when?: string;
  stats?: SocialPostStats;
}

export interface SocialPostChromeProps extends SocialPostContent {
  /** The post's media, sized by the slot; null leaves the slot see-through. */
  media?: ReactNode;
  /** 0 → 1 across one play, for the apps that draw a progress bar. */
  progress?: MotionValue<number>;
  /** The slide on screen and how many there are (a carousel). */
  slide?: number;
  slides?: number;
}
