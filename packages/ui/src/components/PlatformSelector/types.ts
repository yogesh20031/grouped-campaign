import type { ComponentType, SVGProps } from "react";

export type SocialPlatformId = "INSTAGRAM" | "FACEBOOK" | "TIKTOK" | "YOUTUBE";

export interface PlatformConfig {
  id: SocialPlatformId;
  name: string;
  icon?: ComponentType<SVGProps<SVGSVGElement>>;
}

export interface LinkedPlatform {
  isActive: boolean;
  platform: string;
  thirdPartyId: string;
  userName?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
}
