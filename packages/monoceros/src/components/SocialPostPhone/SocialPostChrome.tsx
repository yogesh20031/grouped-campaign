"use client";

import type { MotionValue } from "motion/react";
import type { ReactNode } from "react";
import {
  Add01Icon,
  AddSquareIcon,
  Bookmark02Icon,
  Comment01Icon,
  FavouriteIcon,
  GlobeIcon,
  Home01Icon,
  Menu01Icon,
  Message01Icon,
  MoreHorizontalIcon,
  MoreVerticalIcon,
  MusicNote01Icon,
  Notification01Icon,
  PlayListIcon,
  RepeatIcon,
  RepostIcon,
  Search01Icon,
  SentIcon,
  Share08Icon,
  ThumbsUpIcon,
  UserCircleIcon,
  UserGroupIcon,
  Video01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useMotionValue } from "motion/react";

import type { SocialPostChromeProps, SocialPostLayout } from "./types";
import { cn } from "../../lib/utils";
import {
  ActionRail,
  Avatar,
  CaptionShade,
  CaptionText,
  Progress,
  Scrim,
  TabBar,
  TikTokCreate,
} from "./chrome";

export const isVerticalSocialLayout = (layout: SocialPostLayout) =>
  layout !== "instagram-feed" && layout !== "facebook-post";

interface LayoutProps extends SocialPostChromeProps {
  progress: MotionValue<number>;
  /** The account's picture at a size, honouring `renderAvatar`. */
  avatar: (size: number, square?: boolean) => ReactNode;
  /** "@handle", else the name: for apps that print one. */
  atHandle: string;
  /** The handle without "@", else the name. */
  username: string;
}

function VerticalMedia({ media }: { media: ReactNode }) {
  return (
    <div className="pointer-events-auto absolute inset-0 *:size-full">
      {media}
    </div>
  );
}

function SlideCount({
  slide = 0,
  slides = 0,
  className,
}: {
  slide?: number;
  slides?: number;
  className?: string;
}) {
  if (slides < 2) return null;
  return (
    <span
      className={cn(
        "absolute z-10 rounded-full bg-black/60 px-1.5 py-0.5 text-[9px] font-medium text-white",
        className,
      )}
    >
      {slide + 1}/{slides}
    </span>
  );
}

function SlideDots({
  slide = 0,
  slides = 0,
  on,
  off,
  className,
}: {
  slide?: number;
  slides?: number;
  on: string;
  off: string;
  className?: string;
}) {
  if (slides < 2) return null;
  return (
    <span className={cn("flex gap-1", className)}>
      {Array.from({ length: Math.min(slides, 5) }, (_, i) => (
        <span
          key={i}
          className={cn(
            "size-1 rounded-full",
            i === Math.min(slide, 4) ? on : off,
          )}
        />
      ))}
    </span>
  );
}

function TikTokPost(post: LayoutProps) {
  const { stats } = post;
  return (
    <div className="flex h-full flex-col text-white">
      <div className="relative flex-1">
        <VerticalMedia media={post.media} />
        <Scrim />
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-center pt-10 text-[12px] font-semibold">
          <span className="flex gap-3">
            <span className="text-white/60">Following</span>
            <span className="underline decoration-2 underline-offset-4">
              For You
            </span>
          </span>
          <HugeiconsIcon
            icon={Search01Icon}
            size={17}
            className="absolute right-3"
          />
        </div>
        <ActionRail
          top={
            <div className="relative mb-1.5 rounded-full ring-1 ring-white">
              {post.avatar(30)}
              <span className="absolute -bottom-1.5 left-1/2 grid size-3.5 -translate-x-1/2 place-items-center rounded-full bg-[#fe2c55]">
                <HugeiconsIcon icon={Add01Icon} size={9} strokeWidth={3} />
              </span>
            </div>
          }
          items={[
            { icon: FavouriteIcon, label: stats?.likes },
            { icon: Comment01Icon, label: stats?.comments },
            { icon: Bookmark02Icon, label: stats?.saves },
            { icon: Share08Icon, label: stats?.shares },
          ]}
        />
        <span className="absolute right-2 bottom-12 z-10 grid size-7 animate-[spin_5s_linear_infinite] place-items-center rounded-full bg-neutral-800 ring-4 ring-neutral-900 motion-reduce:animate-none">
          {post.avatar(16)}
        </span>
        <CaptionShade>
          <div className="pr-12 pb-2 pl-3">
            <p className="truncate text-[12px] font-semibold">
              {post.atHandle}
            </p>
            {post.caption && (
              <p className="mt-0.5 line-clamp-2 text-[11px] leading-4">
                <CaptionText text={post.caption} tagClassName="font-semibold" />
              </p>
            )}
            <SlideDots
              slide={post.slide}
              slides={post.slides}
              on="bg-white"
              off="bg-white/40"
              className="mt-1.5"
            />
            <p className="mt-1 flex items-center gap-1 truncate text-[10px]">
              <HugeiconsIcon icon={MusicNote01Icon} size={11} />
              original sound · {post.name}
            </p>
          </div>
          <Progress progress={post.progress} className="bg-white" />
        </CaptionShade>
      </div>
      <TabBar
        active={0}
        icons={[Home01Icon, UserGroupIcon, null, Message01Icon, UserCircleIcon]}
        center={<TikTokCreate />}
      />
    </div>
  );
}

function ReelsPost(post: LayoutProps) {
  const { stats } = post;
  return (
    <div className="flex h-full flex-col text-white">
      <div className="relative flex-1">
        <VerticalMedia media={post.media} />
        <Scrim />
        <div className="absolute inset-x-0 top-0 z-10 flex justify-center gap-4 pt-10 text-[13px] font-semibold">
          <span>Reels</span>
          <span className="text-white/60">Friends</span>
        </div>
        <ActionRail
          items={[
            { icon: FavouriteIcon, label: stats?.likes },
            { icon: Comment01Icon, label: stats?.comments },
            { icon: RepostIcon, label: stats?.reposts },
            { icon: SentIcon, label: stats?.shares },
            { icon: MoreHorizontalIcon },
          ]}
          bottom={
            <span className="rounded-md ring-2 ring-white">
              {post.avatar(20, true)}
            </span>
          }
        />
        <CaptionShade>
          <div className="pr-12 pb-3 pl-3">
            <div className="flex items-center gap-1.5">
              {post.avatar(22)}
              <span className="truncate text-[11px] font-semibold">
                {post.username}
              </span>
              <span className="shrink-0 rounded-md border border-white/70 px-1.5 py-px text-[10px] font-semibold">
                Follow
              </span>
            </div>
            {post.caption && (
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-4">
                <CaptionText text={post.caption} />
              </p>
            )}
            <p className="mt-1.5 inline-flex max-w-full items-center gap-1 truncate rounded-full bg-white/15 px-2 py-0.5 text-[9px]">
              <HugeiconsIcon icon={MusicNote01Icon} size={10} />
              {post.name} · Original audio
            </p>
          </div>
        </CaptionShade>
      </div>
      <TabBar
        active={1}
        icons={[
          Home01Icon,
          Video01Icon,
          SentIcon,
          Search01Icon,
          UserCircleIcon,
        ]}
      />
    </div>
  );
}

function InstagramFeedPost(post: LayoutProps) {
  return (
    <div className="flex h-full flex-col bg-white text-neutral-950">
      <div className="flex items-center gap-2 px-2.5 pt-10 pb-2">
        <span className="rounded-full bg-[linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf,#4f5bd5)] p-[3px]">
          <span className="block rounded-full ring-[1.5px] ring-white">
            {post.avatar(24)}
          </span>
        </span>
        <span className="min-w-0 flex-1 truncate text-[11px] font-semibold">
          {post.username}
        </span>
        <HugeiconsIcon icon={MoreHorizontalIcon} size={15} />
      </div>
      <div className="relative min-h-0 flex-1">
        <div className="pointer-events-auto size-full *:size-full">
          {post.media}
        </div>
        <SlideCount
          slide={post.slide}
          slides={post.slides}
          className="top-2 right-2"
        />
      </div>
      <div className="relative flex items-center gap-3 px-2.5 pt-2">
        <HugeiconsIcon icon={FavouriteIcon} size={18} />
        <HugeiconsIcon icon={Comment01Icon} size={18} />
        <HugeiconsIcon icon={SentIcon} size={18} />
        <SlideDots
          slide={post.slide}
          slides={post.slides}
          on="bg-[#0095f6]"
          off="bg-neutral-300"
          className="absolute left-1/2 -translate-x-1/2"
        />
        <HugeiconsIcon icon={Bookmark02Icon} size={18} className="ml-auto" />
      </div>
      <div className="px-2.5 pt-1.5 pb-2">
        {post.stats?.likes && (
          <p className="text-[11px] font-semibold">{post.stats.likes} likes</p>
        )}
        {post.caption && (
          <p className="line-clamp-2 text-[11px] leading-4">
            <span className="font-semibold">{post.username}</span>{" "}
            <CaptionText text={post.caption} tagClassName="text-[#00376b]" />
          </p>
        )}
        {post.when && (
          <p className="mt-1 text-[9px] text-neutral-500">{post.when}</p>
        )}
      </div>
      <TabBar
        active={0}
        icons={[
          Home01Icon,
          Video01Icon,
          SentIcon,
          Search01Icon,
          UserCircleIcon,
        ]}
        className="border-t border-neutral-200 bg-white text-neutral-950"
      />
    </div>
  );
}

function ShortsPost(post: LayoutProps) {
  const { stats } = post;
  const text = post.title || post.caption;
  return (
    <div className="flex h-full flex-col text-white">
      <div className="relative flex-1">
        <VerticalMedia media={post.media} />
        <Scrim />
        <div className="absolute inset-x-0 top-0 z-10 flex justify-end px-3 pt-10">
          <HugeiconsIcon icon={Search01Icon} size={17} />
        </div>
        <ActionRail
          items={[
            { icon: FavouriteIcon, label: stats?.likes },
            { icon: Comment01Icon, label: stats?.comments },
            { icon: Share08Icon, label: "Share" },
            { icon: RepeatIcon, label: "Remix" },
            { icon: MoreVerticalIcon },
          ]}
          className="bottom-[7.75rem]"
        />
        <CaptionShade>
          <div className="px-3 pb-2.5">
            <div className="flex items-center gap-1.5">
              {post.avatar(22)}
              <span className="min-w-0 truncate text-[11px] font-semibold">
                {post.atHandle}
              </span>
              <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-black">
                Subscribe
              </span>
            </div>
            {text && (
              <p className="mt-1.5 line-clamp-2 pr-9 text-[11px] leading-4">
                <CaptionText text={text} tagClassName="text-white/80" />
              </p>
            )}
            <p className="mt-1.5 inline-flex max-w-full items-center gap-1 truncate rounded-full bg-white/15 px-2 py-0.5 text-[9px]">
              <HugeiconsIcon icon={MusicNote01Icon} size={10} />
              Original sound · {post.name}
            </p>
          </div>
          <Progress progress={post.progress} className="bg-[#ff0033]" />
        </CaptionShade>
      </div>
      <TabBar
        active={1}
        icons={[
          Home01Icon,
          Video01Icon,
          AddSquareIcon,
          PlayListIcon,
          UserCircleIcon,
        ]}
      />
    </div>
  );
}

function FacebookPost(post: LayoutProps) {
  const { stats } = post;
  const counts = [
    stats?.comments && `${stats.comments} comments`,
    stats?.shares && `${stats.shares} shares`,
  ].filter(Boolean);
  return (
    <div className="flex h-full flex-col bg-white text-neutral-950">
      <div className="flex items-center gap-2 px-3 pt-10 pb-2">
        {post.avatar(28)}
        <div className="min-w-0 flex-1">
          <p className="truncate text-[12px] leading-4 font-semibold">
            {post.name}
          </p>
          <p className="flex items-center gap-1 text-[10px] leading-3 text-neutral-500">
            {post.when && <>{post.when} · </>}
            <HugeiconsIcon icon={GlobeIcon} size={9} />
          </p>
        </div>
        <HugeiconsIcon
          icon={MoreHorizontalIcon}
          size={16}
          className="text-neutral-500"
        />
      </div>
      {post.caption && (
        <p className="mb-2 line-clamp-3 px-3 text-[11px] leading-4">
          <CaptionText
            text={post.caption}
            tagClassName="font-medium text-[#0866ff]"
          />
        </p>
      )}
      <div className="relative min-h-0 flex-1">
        <div className="pointer-events-auto size-full *:size-full">
          {post.media}
        </div>
        <SlideCount
          slide={post.slide}
          slides={post.slides}
          className="top-2 right-2"
        />
      </div>
      {(stats?.likes || counts.length > 0) && (
        <div className="flex items-center justify-between px-3 pt-1.5 text-[10px] text-neutral-500">
          <span>{stats?.likes && <>👍❤️ {stats.likes}</>}</span>
          <span>{counts.join(" · ")}</span>
        </div>
      )}
      <div className="mx-3 mt-1.5 flex items-center justify-around border-t border-neutral-200 py-2 text-[10px] font-medium text-neutral-500">
        <span className="flex items-center gap-1">
          <HugeiconsIcon icon={ThumbsUpIcon} size={13} /> Like
        </span>
        <span className="flex items-center gap-1">
          <HugeiconsIcon icon={Comment01Icon} size={13} /> Comment
        </span>
        <span className="flex items-center gap-1">
          <HugeiconsIcon icon={Share08Icon} size={13} /> Share
        </span>
      </div>
      <TabBar
        active={0}
        icons={[
          Home01Icon,
          Video01Icon,
          UserGroupIcon,
          Notification01Icon,
          Menu01Icon,
        ]}
        className="border-t border-neutral-200 bg-white text-neutral-950 [&>*:first-child]:text-[#0866ff]"
      />
    </div>
  );
}

function FacebookReel(post: LayoutProps) {
  const { stats } = post;
  return (
    <div className="flex h-full flex-col text-white">
      <div className="relative flex-1">
        <VerticalMedia media={post.media} />
        <Scrim />
        <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-3 pt-10 text-[13px] font-semibold">
          <span>Reels</span>
          <HugeiconsIcon icon={Search01Icon} size={17} />
        </div>
        <ActionRail
          items={[
            { icon: ThumbsUpIcon, label: stats?.likes },
            { icon: Comment01Icon, label: stats?.comments },
            { icon: Share08Icon, label: stats?.shares },
            { icon: MoreHorizontalIcon },
          ]}
        />
        <CaptionShade>
          <div className="pr-12 pb-3 pl-3">
            <div className="flex items-center gap-1.5">
              {post.avatar(22)}
              <span className="truncate text-[11px] font-semibold">
                {post.name}
              </span>
              <span className="shrink-0 text-[10px] font-semibold">
                · Follow
              </span>
            </div>
            {post.caption && (
              <p className="mt-1.5 line-clamp-2 text-[11px] leading-4">
                <CaptionText text={post.caption} tagClassName="font-semibold" />
              </p>
            )}
            <p className="mt-1.5 inline-flex max-w-full items-center gap-1 truncate rounded-full bg-white/15 px-2 py-0.5 text-[9px]">
              <HugeiconsIcon icon={MusicNote01Icon} size={10} />
              {post.name} · Original audio
            </p>
          </div>
        </CaptionShade>
      </div>
      <TabBar
        active={1}
        icons={[
          Home01Icon,
          Video01Icon,
          UserGroupIcon,
          Notification01Icon,
          Menu01Icon,
        ]}
      />
    </div>
  );
}

const LAYOUTS: Record<SocialPostLayout, (post: LayoutProps) => ReactNode> = {
  tiktok: TikTokPost,
  reels: ReelsPost,
  "instagram-feed": InstagramFeedPost,
  shorts: ShortsPost,
  "facebook-post": FacebookPost,
  "facebook-reel": FacebookReel,
};

/**
 * Render inside a `SocialPostScreen`. To crossfade over media that stays
 * mounted, pass `media={null}` and draw the media underneath.
 */
export function SocialPostChrome({
  progress: progressProp,
  ...post
}: SocialPostChromeProps) {
  const fallbackProgress = useMotionValue(0);
  const Layout = LAYOUTS[post.layout];
  const handle = post.handle?.replace(/^@/, "").trim() || null;
  const name = post.name.replace(/^@/, "").trim() || handle || "";
  const avatar = (size: number, square?: boolean) =>
    post.renderAvatar ? (
      post.renderAvatar({ size, square })
    ) : (
      <Avatar
        size={size}
        url={post.avatarUrl}
        name={handle ?? name}
        square={square}
      />
    );
  return (
    <div className="pointer-events-none size-full">
      <Layout
        {...post}
        name={name}
        progress={progressProp ?? fallbackProgress}
        avatar={avatar}
        atHandle={handle ? `@${handle}` : name}
        username={handle ?? name}
      />
    </div>
  );
}
