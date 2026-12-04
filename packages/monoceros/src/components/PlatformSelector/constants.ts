import facebookIcon from "../../assets/images/facebook.svg";
import instagramIcon from "../../assets/images/instagram.svg";
import tiktokIcon from "../../assets/images/tiktok.svg";
import { resolveIconSrc } from "../../helpers";
import { Facebook } from "../../svgs/socials/Facebook";
import { Instagram } from "../../svgs/socials/Instagram";
import { TikTok } from "../../svgs/socials/Tiktok";
import { YouTube } from "../../svgs/socials/Youtube";

import type { PlatformConfig } from "./types";

export const SOCIAL_PLATFORM_ICONS = {
  INSTAGRAM: resolveIconSrc(instagramIcon),
  TIKTOK: resolveIconSrc(tiktokIcon),
  FACEBOOK: resolveIconSrc(facebookIcon),
} as const;

export const AVAILABLE_SOCIAL_PLATFORMS: PlatformConfig[] = [
  {
    id: "INSTAGRAM",
    name: "Instagram",
    icon: Instagram,
  },
  {
    id: "TIKTOK",
    name: "TikTok",
    icon: TikTok,
  },
  {
    id: "YOUTUBE",
    name: "YouTube",
    icon: YouTube,
  },
  {
    id: "FACEBOOK",
    name: "Facebook",
    icon: Facebook,
  },
];
