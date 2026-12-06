import { redirect } from "next/navigation";
import { cache } from "react";

import { meResponseSchema, UserRole } from "@gc/shared";
import type { SessionUser } from "@gc/shared";

import { apiFetch } from "./api";
import { getToken } from "./session-cookie";
import { loginPath, surfacePath } from "./surface";

// cache() makes layouts and pages in one request share a single /me call.
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = await getToken();
  if (!token) return null;
  const result = await apiFetch("/me", { schema: meResponseSchema });
  return result.ok ? result.data.user : null;
});

export const homePathFor = (user: SessionUser) =>
  user.role === UserRole.BUSINESS ? "/campaigns" : "/creator/jobs";

export async function requireBrand() {
  const user = await getSessionUser();
  if (!user) redirect(await loginPath());
  if (!user.business) redirect(await surfacePath(homePathFor(user)));
  return { user, business: user.business };
}

export async function requireCreator() {
  const user = await getSessionUser();
  if (!user) redirect(await loginPath());
  if (!user.creator) redirect(await surfacePath(homePathFor(user)));
  return { user, creator: user.creator };
}
