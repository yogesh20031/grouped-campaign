import type { z } from "zod";

import type { VideoShareState } from "../types";

export type PlatformId = "YOUTUBE" | "TIKTOK" | "FACEBOOK" | "INSTAGRAM";

export type FieldDescriptor = {
  platformId: PlatformId;
  select: (state: VideoShareState) => unknown;
  schema: z.ZodTypeAny;
  when?: (state: VideoShareState) => boolean;
};

export type FieldError = {
  videoId: string;
  platformId: PlatformId;
  fieldKey: string;
  message: string;
};

export type FieldErrorState = {
  message?: string;
  invalid: boolean;
};

export type FieldRefCallback = (el: HTMLElement | null) => void;
