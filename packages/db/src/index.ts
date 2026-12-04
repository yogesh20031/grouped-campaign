import { PrismaClient } from "@prisma/client";

declare global {
  var gcPrisma: PrismaClient | undefined;
}

// One client per process. In dev, hot reload re-runs this file, so reuse the client kept on globalThis.
export const prisma = globalThis.gcPrisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalThis.gcPrisma = prisma;

export * from "@prisma/client";
