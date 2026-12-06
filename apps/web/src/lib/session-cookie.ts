import { cookies } from "next/headers";

import { PHONE_SESSION_COOKIE, SESSION_COOKIE } from "./session-constants";
import { isPhoneSurface } from "./surface";

const SEVEN_DAYS_IN_SECONDS = 60 * 60 * 24 * 7;

const cookieName = async () => ((await isPhoneSurface()) ? PHONE_SESSION_COOKIE : SESSION_COOKIE);

export async function getToken() {
  const store = await cookies();
  return store.get(await cookieName())?.value ?? null;
}

export async function setSession(token: string) {
  const store = await cookies();
  store.set(await cookieName(), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SEVEN_DAYS_IN_SECONDS,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(await cookieName());
}
