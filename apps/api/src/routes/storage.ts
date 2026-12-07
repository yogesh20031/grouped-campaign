import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

import type { FastifyInstance } from "fastify";
import { z } from "zod";

import { MAX_VIDEO_BYTES } from "@gc/shared";

import { AppError, forbidden, notFound } from "../lib/errors";
import { attachmentHeader } from "../lib/storage";
import type { LocalStorage } from "../lib/storage";

const linkQuery = z.object({
  key: z.string(),
  expires: z.string(),
  signature: z.string(),
  download: z.string().max(200).optional(),
});

const CONTENT_TYPES: Record<string, string> = {
  ".mp4": "video/mp4",
  ".mov": "video/quicktime",
  ".webm": "video/webm",
};

// Stands in for R2 on a developer's machine and in tests: the same signed-link upload and playback,
// with files kept on disk.
export async function localStorageRoutes(app: FastifyInstance, { local }: { local: LocalStorage }) {
  // Video bodies arrive as raw bytes; this parser only applies inside this plugin.
  app.addContentTypeParser("*", (_request, payload, done) => done(null, payload));

  app.put("/storage/upload", async (request, reply) => {
    const { key, expires, signature } = linkQuery.parse(request.query);
    if (!local.verify("upload", key, expires, signature))
      throw forbidden("This upload link isn't valid.");

    const filePath = local.filePathOf(key);
    await mkdir(path.dirname(filePath), { recursive: true });
    // Counts bytes as they stream in and stops the upload once it passes MAX_VIDEO_BYTES; a partial
    // file is deleted in the catch below.
    let received = 0;
    const sizeGuard = new Transform({
      transform(chunk: Buffer, _encoding, callback) {
        received += chunk.length;
        if (received > MAX_VIDEO_BYTES)
          callback(new AppError(413, "VALIDATION", "This video is too large."));
        else callback(null, chunk);
      },
    });
    try {
      await pipeline(request.raw, sizeGuard, createWriteStream(filePath));
    } catch (error) {
      await rm(filePath, { force: true });
      throw error;
    }
    return reply.status(200).send({ ok: true });
  });

  app.get("/storage/file", async (request, reply) => {
    const { key, expires, signature, download } = linkQuery.parse(request.query);
    if (!local.verify("file", key, expires, signature))
      throw forbidden("This video link isn't valid.");
    const size = await local.sizeOf(key);
    if (size === null) throw notFound("This video isn't available.");
    if (download) reply.header("content-disposition", attachmentHeader(download));
    return reply
      .header("content-type", CONTENT_TYPES[path.extname(key)] ?? "application/octet-stream")
      .header("content-length", size)
      .send(createReadStream(local.filePathOf(key)));
  });
}
