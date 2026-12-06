export const SESSION_COOKIE = "gc_session";

// The creator phone beside the brand screens has its own login, so one browser can show both sides
// at once. Requests under PHONE_PREFIX use PHONE_SESSION_COOKIE; proxy.ts marks them with SURFACE_HEADER.
export const PHONE_SESSION_COOKIE = "gc_phone_session";
export const PHONE_PREFIX = "/phone";
export const PHONE_LOGIN_PATH = "/creator-login";
export const SURFACE_HEADER = "x-gc-surface";
