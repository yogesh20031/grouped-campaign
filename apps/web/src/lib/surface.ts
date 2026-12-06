import { headers } from "next/headers";

import { PHONE_LOGIN_PATH, PHONE_PREFIX, SURFACE_HEADER } from "./session-constants";

export async function isPhoneSurface() {
  return (await headers()).get(SURFACE_HEADER) === "phone";
}

// Keeps redirects and links inside the phone when the request came from it.
export async function surfacePath(path: string) {
  return (await isPhoneSurface()) ? `${PHONE_PREFIX}${path}` : path;
}

export async function loginPath() {
  return (await isPhoneSurface()) ? `${PHONE_PREFIX}${PHONE_LOGIN_PATH}` : "/login";
}
