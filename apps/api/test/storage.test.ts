import { describe, expect, it } from "vitest";

import { loadEnv } from "../src/env";
import { createStorage } from "../src/lib/storage";

const baseEnv = { DATABASE_URL: "postgresql://unused", JWT_SECRET: "x".repeat(32) };
const R2_ENV = {
  R2_ACCOUNT_ID: "account123",
  R2_ACCESS_KEY_ID: "access-key",
  R2_SECRET_ACCESS_KEY: "secret-key",
  R2_BUCKET: "videos",
};

describe("createStorage", () => {
  it("signs short-lived R2 links for upload and playback", async () => {
    const { storage, local } = createStorage(loadEnv({ ...baseEnv, ...R2_ENV }));
    expect(local).toBeNull();

    const upload = new URL((await storage?.uploadUrl("campaigns/c1/videos/v1/v1-a.mp4")) ?? "");
    expect(upload.host).toBe("account123.r2.cloudflarestorage.com");
    expect(upload.pathname).toBe("/videos/campaigns/c1/videos/v1/v1-a.mp4");
    expect(upload.searchParams.get("X-Amz-Expires")).toBe("3600");
    expect(upload.searchParams.get("X-Amz-Signature")).toMatch(/^[0-9a-f]{64}$/);

    const download = new URL((await storage?.downloadUrl("campaigns/c1/videos/v1/v1-a.mp4")) ?? "");
    expect(download.searchParams.get("X-Amz-Signature")).not.toBe(
      upload.searchParams.get("X-Amz-Signature"),
    );
  });

  it("turns uploads off in production until R2 is set up", () => {
    expect(createStorage(loadEnv({ ...baseEnv, NODE_ENV: "production" }))).toEqual({
      storage: null,
      local: null,
    });
  });

  it("needs all four R2 settings", () => {
    const { local } = createStorage(loadEnv({ ...baseEnv, ...R2_ENV, R2_BUCKET: "" }));
    expect(local).not.toBeNull();
  });
});
