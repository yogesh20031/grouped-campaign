import { createHmac, timingSafeEqual } from "node:crypto";
import { stat } from "node:fs/promises";
import path from "node:path";

import { AwsClient } from "aws4fetch";

import type { Env } from "../env";

// Creators' browsers send videos straight to storage through short-lived signed links, so a large
// file never passes through this API.
export type DownloadOptions = { attachmentName?: string };

export type VideoStorage = {
  uploadUrl: (key: string) => Promise<string>;
  // With attachmentName the browser saves the file under that name instead of playing it.
  downloadUrl: (key: string, options?: DownloadOptions) => Promise<string>;
  sizeOf: (key: string) => Promise<number | null>;
};

export type LocalStorage = VideoStorage & {
  filePathOf: (key: string) => string;
  verify: (operation: LocalOperation, key: string, expires: string, signature: string) => boolean;
};

export type LocalOperation = "upload" | "file";

const LINK_TTL_SECONDS = 60 * 60;
// Links are signed as of the start of the current 15-minute window, not "now". The same video then gets
// the same URL for the whole window, so a page that refreshes (the creator phone does every few seconds)
// doesn't hand the player a new src and restart the video. Each link still has 45+ minutes left.
const LINK_WINDOW_SECONDS = 15 * 60;

const signingTimeSeconds = () =>
  Math.floor(Date.now() / 1000 / LINK_WINDOW_SECONDS) * LINK_WINDOW_SECONDS;

// The compact ISO form AWS signing expects, e.g. 20261207T101500Z.
const amzDateOf = (seconds: number) =>
  new Date(seconds * 1000).toISOString().replace(/[:-]|\.\d{3}/g, "");

// Storage keys become file paths in local mode, so only lowercase letters, digits and / . _ - are
// allowed, and ".." is rejected to keep a key from reaching outside the upload folder.
const SAFE_KEY = /^[a-z0-9][a-z0-9/._-]*$/;

export const isSafeStorageKey = (key: string) => SAFE_KEY.test(key) && !key.includes("..");

export function createStorage(env: Env): {
  storage: VideoStorage | null;
  local: LocalStorage | null;
} {
  if (env.R2_ACCOUNT_ID && env.R2_ACCESS_KEY_ID && env.R2_SECRET_ACCESS_KEY && env.R2_BUCKET) {
    return {
      storage: r2Storage({
        accountId: env.R2_ACCOUNT_ID,
        accessKeyId: env.R2_ACCESS_KEY_ID,
        secretAccessKey: env.R2_SECRET_ACCESS_KEY,
        bucket: env.R2_BUCKET,
      }),
      local: null,
    };
  }
  // Render's disk is wiped on every deploy, so production never keeps videos locally.
  if (env.NODE_ENV === "production") return { storage: null, local: null };

  const local = localStorage({
    directory: path.resolve(env.UPLOAD_DIR),
    publicUrl: (env.API_PUBLIC_URL ?? `http://localhost:${env.PORT}`).replace(/\/$/, ""),
    secret: env.JWT_SECRET,
  });
  return { storage: local, local };
}

type R2Config = { accountId: string; accessKeyId: string; secretAccessKey: string; bucket: string };

function r2Storage(config: R2Config): VideoStorage {
  const client = new AwsClient({
    accessKeyId: config.accessKeyId,
    secretAccessKey: config.secretAccessKey,
    service: "s3",
    region: "auto",
  });
  const objectUrl = (key: string) =>
    new URL(`https://${config.accountId}.r2.cloudflarestorage.com/${config.bucket}/${key}`);

  const signedLink = async (key: string, method: "GET" | "PUT", attachmentName?: string) => {
    const url = objectUrl(key);
    url.searchParams.set("X-Amz-Expires", String(LINK_TTL_SECONDS));
    if (attachmentName) {
      url.searchParams.set("response-content-disposition", attachmentHeader(attachmentName));
    }
    const signed = await client.sign(new Request(url, { method }), {
      aws: { signQuery: true, datetime: amzDateOf(signingTimeSeconds()) },
    });
    return signed.url;
  };

  return {
    uploadUrl: (key) => signedLink(key, "PUT"),
    downloadUrl: (key, options) => signedLink(key, "GET", options?.attachmentName),
    async sizeOf(key) {
      const response = await client.fetch(objectUrl(key), { method: "HEAD" });
      if (!response.ok) return null;
      return Number(response.headers.get("content-length") ?? 0);
    },
  };
}

type LocalConfig = { directory: string; publicUrl: string; secret: string };

function localStorage(config: LocalConfig): LocalStorage {
  const signatureOf = (operation: LocalOperation, key: string, expires: string) =>
    createHmac("sha256", config.secret)
      .update(`${operation}\n${key}\n${expires}`)
      .digest("base64url");

  const signedLink = async (operation: LocalOperation, key: string, attachmentName?: string) => {
    const expires = String(signingTimeSeconds() + LINK_TTL_SECONDS);
    const query = new URLSearchParams({
      key,
      expires,
      signature: signatureOf(operation, key, expires),
    });
    if (attachmentName) query.set("download", attachmentName);
    return `${config.publicUrl}/v1/storage/${operation}?${query.toString()}`;
  };

  const filePathOf = (key: string) => path.join(config.directory, key);

  return {
    uploadUrl: (key) => signedLink("upload", key),
    downloadUrl: (key, options) => signedLink("file", key, options?.attachmentName),
    async sizeOf(key) {
      const info = await stat(filePathOf(key)).catch(() => null);
      return info?.isFile() ? info.size : null;
    },
    filePathOf,
    verify(operation, key, expires, signature) {
      if (!isSafeStorageKey(key) || Number(expires) * 1000 < Date.now()) return false;
      const expected = Buffer.from(signatureOf(operation, key, expires));
      const given = Buffer.from(signature);
      return expected.length === given.length && timingSafeEqual(expected, given);
    },
  };
}

// Quotes and non-ASCII characters can't go in a plain filename, so they get a safe fallback plus the
// RFC 5987 form that browsers use when present.
export function attachmentHeader(fileName: string) {
  const plain = fileName.replace(/[^\x20-\x7e]|["\\]/g, "_");
  return `attachment; filename="${plain}"; filename*=UTF-8''${encodeURIComponent(fileName)}`;
}
