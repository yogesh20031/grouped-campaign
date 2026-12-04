import { createHash, randomBytes } from "node:crypto";

import { INVITATION_TTL_DAYS } from "@gc/shared";

const DAY_MS = 24 * 60 * 60 * 1000;

// Only the hash is stored, so a database leak doesn't hand out working invite links.
export const hashInvitationToken = (token: string) => createHash("sha256").update(token).digest("hex");

export function newInvitationToken(now = new Date()) {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: hashInvitationToken(token),
    expiresAt: new Date(now.getTime() + INVITATION_TTL_DAYS * DAY_MS),
  };
}
