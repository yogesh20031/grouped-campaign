import type { TikTokCreatorCaps, TikTokPrivacyLevel } from "./types";

const PRIVACY_LABELS: Record<TikTokPrivacyLevel, string> = {
  PUBLIC_TO_EVERYONE: "public",
  MUTUAL_FOLLOW_FRIENDS: "friends-only",
  FOLLOWER_OF_CREATOR: "followers-only",
  SELF_ONLY: "private",
};

export function formatTikTokHandle(
  userName: string | null | undefined,
): string {
  const displayName = userName || "unknown";
  return displayName.startsWith("@")
    ? displayName
    : `@${displayName.toLowerCase().replace(/\s+/g, "")}`;
}

export function formatMaxDuration(sec: number): string {
  if (sec >= 60 && sec % 60 === 0) {
    const minutes = sec / 60;
    return minutes === 1 ? "1 min" : `up to ${minutes} min`;
  }
  if (sec >= 60) {
    return `up to ${Math.floor(sec / 60)} min`;
  }
  return `max ${sec}s`;
}

export function intersectPrivacy(
  caps: TikTokCreatorCaps[],
): TikTokPrivacyLevel[] {
  if (caps.length === 0) return [];
  return caps.reduce<TikTokPrivacyLevel[]>(
    (acc, c) => acc.filter((p) => c.privacyOptions.includes(p)),
    [...caps[0].privacyOptions],
  );
}

export function isDisabledByAny(
  caps: TikTokCreatorCaps[],
  key: "commentDisabled" | "duetDisabled" | "stitchDisabled",
): boolean {
  return caps.some((c) => c[key]);
}

export function maxAllowedDuration(caps: TikTokCreatorCaps[]): number {
  if (caps.length === 0) return Number.POSITIVE_INFINITY;
  return Math.min(...caps.map((c) => c.maxDurationSec));
}

export function capsDiverge(caps: TikTokCreatorCaps[]): boolean {
  if (caps.length < 2) return false;
  const [first, ...rest] = caps;
  const privacyKey = (c: TikTokCreatorCaps) =>
    [...c.privacyOptions].sort().join(",");
  return rest.some(
    (c) =>
      privacyKey(c) !== privacyKey(first) ||
      c.maxDurationSec !== first.maxDurationSec ||
      c.commentDisabled !== first.commentDisabled ||
      c.duetDisabled !== first.duetDisabled ||
      c.stitchDisabled !== first.stitchDisabled,
  );
}

export function findFirstExcludingAccount(
  caps: TikTokCreatorCaps[],
  predicate: (cap: TikTokCreatorCaps) => boolean,
): TikTokCreatorCaps | undefined {
  return caps.find(predicate);
}

export function findExcludingAccounts(
  caps: TikTokCreatorCaps[],
  predicate: (cap: TikTokCreatorCaps) => boolean,
): TikTokCreatorCaps[] {
  return caps.filter(predicate);
}

export function privacyExclusionLabel(privacy: TikTokPrivacyLevel): string {
  return PRIVACY_LABELS[privacy] ?? privacy.toLowerCase();
}

export function getNeutralCapabilitySummary(cap: TikTokCreatorCaps): string {
  const parts: string[] = [];
  const interactions: string[] = [];
  if (!cap.commentDisabled) interactions.push("Comment");
  if (!cap.duetDisabled) interactions.push("Duet");
  if (!cap.stitchDisabled) interactions.push("Stitch");

  if (interactions.length === 3) {
    parts.push("All interactions available");
  } else if (interactions.length > 0) {
    parts.push(`${interactions.join(", ")} available`);
  } else {
    parts.push("No interactions available");
  }

  parts.push(formatMaxDuration(cap.maxDurationSec));
  return parts.join(" · ");
}

export function getAccountCapabilitySummary(
  account: TikTokCreatorCaps,
  selectedCaps: TikTokCreatorCaps[],
): { hasRestriction: boolean; summary: string } {
  const peers = selectedCaps.filter((c) => c.accountId !== account.accountId);
  if (peers.length === 0) {
    return {
      hasRestriction: false,
      summary: getNeutralCapabilitySummary(account),
    };
  }

  const restrictions: string[] = [];
  const peerMaxDuration = Math.max(...peers.map((p) => p.maxDurationSec));
  if (account.maxDurationSec < peerMaxDuration) {
    restrictions.push(`max ${account.maxDurationSec}s`);
  }
  if (account.duetDisabled && peers.some((p) => !p.duetDisabled)) {
    restrictions.push("Duet off");
  }
  if (account.commentDisabled && peers.some((p) => !p.commentDisabled)) {
    restrictions.push("Comment off");
  }
  if (account.stitchDisabled && peers.some((p) => !p.stitchDisabled)) {
    restrictions.push("Stitch off");
  }

  const unionPrivacy = [
    ...new Set(peers.flatMap((p) => p.privacyOptions)),
  ] as TikTokPrivacyLevel[];
  const missingPrivacy = unionPrivacy.filter(
    (p) => !account.privacyOptions.includes(p),
  );
  for (const privacy of missingPrivacy) {
    restrictions.push(`no ${privacyExclusionLabel(privacy)} privacy`);
  }

  if (account.isRateLimited) {
    restrictions.push("rate limited");
  }

  if (restrictions.length === 0) {
    return {
      hasRestriction: false,
      summary: getNeutralCapabilitySummary(account),
    };
  }

  return {
    hasRestriction: true,
    summary: restrictions.join(" · "),
  };
}

export function isPrivateOrFriendsPrivacy(
  privacy: TikTokPrivacyLevel | "",
): boolean {
  return privacy === "SELF_ONLY" || privacy === "MUTUAL_FOLLOW_FRIENDS";
}

export function settingsValidForCaps(
  settings: {
    privacyLevel: TikTokPrivacyLevel | "";
    allowComment: boolean;
    allowDuet: boolean;
    allowStitch: boolean;
  },
  caps: TikTokCreatorCaps,
): boolean {
  if (
    settings.privacyLevel &&
    !caps.privacyOptions.includes(settings.privacyLevel)
  ) {
    return false;
  }
  if (settings.allowComment && caps.commentDisabled) return false;
  if (settings.allowDuet && caps.duetDisabled) return false;
  if (settings.allowStitch && caps.stitchDisabled) return false;
  return true;
}

export function coerceSettingsForCaps(
  settings: {
    privacyLevel: TikTokPrivacyLevel | "";
    allowComment: boolean;
    allowDuet: boolean;
    allowStitch: boolean;
    commercialContentEnabled: boolean;
    commercialContentType: import("./types").TikTokCommercialContentType | null;
  },
  caps: TikTokCreatorCaps,
): typeof settings {
  const privacyLevel = !settings.privacyLevel
    ? ""
    : caps.privacyOptions.includes(settings.privacyLevel)
      ? settings.privacyLevel
      : "";

  return {
    ...settings,
    privacyLevel,
    allowComment: caps.commentDisabled ? false : settings.allowComment,
    allowDuet: caps.duetDisabled ? false : settings.allowDuet,
    allowStitch: caps.stitchDisabled ? false : settings.allowStitch,
  };
}
