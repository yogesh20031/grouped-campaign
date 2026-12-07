import { createHash, randomBytes } from "node:crypto";

import { INVITATION_TTL_DAYS } from "@gc/shared";

const DAY_MS = 24 * 60 * 60 * 1000;

// Only the hash is stored, so a database leak doesn't hand out working invite links.
export const hashInvitationToken = (token: string) => createHash("sha256").update(token).digest("hex");

// Creates a fresh invite token for a brand invitation.
// - `token` is the raw value that goes into the emailed invite link; it is never saved.
// - `tokenHash` is what gets stored, and is compared against the hash of the token in an incoming link.
// - `expiresAt` is INVITATION_TTL_DAYS from `now`; `now` is a parameter so tests can pin the time.
export function newInvitationToken(now = new Date()) {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: hashInvitationToken(token),
    expiresAt: new Date(now.getTime() + INVITATION_TTL_DAYS * DAY_MS),
  };
}
