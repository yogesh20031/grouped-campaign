import type { FacebookProfile } from "../CaptionEditor";
import type { PlatformAccount, VideoShareState } from "./types";

export function applyDefaultAccountSelections(
  state: VideoShareState,
  platformAccounts: Record<string, PlatformAccount[]>,
  facebookProfiles: FacebookProfile[],
): VideoShareState {
  let next = state;

  const withLinkIds = (
    platformId: string,
    current: string[],
    patch: (linkIds: string[]) => VideoShareState,
  ) => {
    if (!next.selectedPlatforms.includes(platformId)) return;
    const accounts = platformAccounts[platformId] ?? [];
    if (accounts.length !== 1 || current.length > 0) return;
    next = patch([accounts[0].linkId]);
  };

  withLinkIds("INSTAGRAM", next.instagram.linkIds, (linkIds) => ({
    ...next,
    instagram: { ...next.instagram, linkIds },
  }));

  withLinkIds("TIKTOK", next.tiktok.linkIds, (linkIds) => ({
    ...next,
    tiktok: { ...next.tiktok, linkIds },
  }));

  withLinkIds("YOUTUBE", next.youtube.linkIds, (linkIds) => ({
    ...next,
    youtube: { ...next.youtube, linkIds },
  }));

  if (
    next.selectedPlatforms.includes("FACEBOOK") &&
    facebookProfiles.length === 1 &&
    next.facebook.profileIds.length === 0
  ) {
    next = {
      ...next,
      facebook: {
        ...next.facebook,
        profileIds: [facebookProfiles[0].id],
      },
    };
  }

  return next;
}
