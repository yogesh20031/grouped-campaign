import { z } from "zod";

import type { VideoShareState } from "../types";
import type { FieldDescriptor, PlatformId } from "./types";

export const STATIC_FIELDS = {
  "youtube.title": {
    platformId: "YOUTUBE",
    select: (s) => s.youtube.title,
    schema: z.string().trim().min(1, "Title is required"),
  },
  "tiktok.privacyLevel": {
    platformId: "TIKTOK",
    select: (s) => s.tiktok.settings.privacyLevel,
    schema: z.enum(
      [
        "PUBLIC_TO_EVERYONE",
        "MUTUAL_FOLLOW_FRIENDS",
        "FOLLOWER_OF_CREATOR",
        "SELF_ONLY",
      ],
      { message: "Select who can view this video" },
    ),
  },
  "facebook.profileIds": {
    platformId: "FACEBOOK",
    select: (s) => s.facebook.profileIds,
    schema: z.array(z.string()).min(1, "Select at least one Facebook page"),
  },
  "instagram.linkIds": {
    platformId: "INSTAGRAM",
    select: (s) => s.instagram.linkIds,
    schema: z.array(z.string()).min(1, "Select at least one Instagram account"),
  },
  "tiktok.linkIds": {
    platformId: "TIKTOK",
    select: (s) => s.tiktok.linkIds,
    schema: z.array(z.string()).min(1, "Select at least one TikTok account"),
  },
  "youtube.linkIds": {
    platformId: "YOUTUBE",
    select: (s) => s.youtube.linkIds,
    schema: z.array(z.string()).min(1, "Select at least one YouTube account"),
  },
  "tiktok.commercialContentType": {
    platformId: "TIKTOK",
    select: (s) => s.tiktok.settings.commercialContentType,
    schema: z.enum(["yourBrand", "brandedContent", "both"], {
      message: "Select Your brand, Branded content, or both",
    }),
    when: (s) =>
      s.selectedPlatforms.includes("TIKTOK") &&
      s.tiktok.settings.commercialContentEnabled,
  },
  "instagram.collaboratorIdentifiers": {
    platformId: "INSTAGRAM",
    select: (s) => s.collaborators.INSTAGRAM?.identifiers ?? [],
    schema: z
      .array(z.string())
      .min(1, "Add a collaborator account to continue"),
    when: (s) =>
      s.selectedPlatforms.includes("INSTAGRAM") &&
      s.collaborators.INSTAGRAM?.enabled === true,
  },
  "facebook.collaboratorIdentifiers": {
    platformId: "FACEBOOK",
    select: (s) => s.collaborators.FACEBOOK?.identifiers ?? [],
    schema: z
      .array(z.string())
      .min(1, "Add a collaborator account to continue"),
    when: (s) =>
      s.selectedPlatforms.includes("FACEBOOK") &&
      s.collaborators.FACEBOOK?.enabled === true,
  },
  // "instagram.caption": {
  //   platformId: "INSTAGRAM",
  //   select: (s) => s.instagram.caption,
  //   schema: z.string().min(1, "Please add caption"),
  // }
} as const satisfies Record<string, FieldDescriptor>;

export type StaticFieldKey = keyof typeof STATIC_FIELDS;

export type DynamicFieldKey = `schedule.${string}.dateTime`;

export type TikTokDynamicFieldKey =
  | `tiktok.perAccount.${string}.privacyLevel`
  | `tiktok.perAccount.${string}.commercialContentType`
  | "tiktok.duration"
  | "tiktok.rateLimit";

export type FieldKey = StaticFieldKey | DynamicFieldKey | TikTokDynamicFieldKey;

export const getDynamicFields = (
  state: VideoShareState,
): Array<{ key: DynamicFieldKey; descriptor: FieldDescriptor }> =>
  state.selectedPlatforms.map((platformId) => ({
    key: `schedule.${platformId}.dateTime` as DynamicFieldKey,
    descriptor: {
      platformId: platformId as PlatformId,
      select: (s) => s.schedule[platformId]?.dateTime ?? "",
      schema: z
        .string()
        .min(1, "Pick a date and time")
        .refine(
          (value) => {
            const ts = new Date(value).getTime();
            return Number.isFinite(ts) && ts > Date.now();
          },
          { message: "Pick a future date and time" },
        ),
      when: (s) => s.schedule[platformId]?.type === "scheduled",
    },
  }));
