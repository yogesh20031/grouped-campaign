import { execFileSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";
import type { ChildProcess } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { startLocalPostgres } from "@gc/db/testing";

// Starts a throwaway database, the API and the built web app for the browser tests.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DB_PORT = 5435;
const API_PORT = 4100;
const WEB_PORT = 3100;

// Without a Resend key the API writes each email here, and the tests read invite links from it.
const OUTBOX_DIR = path.join(root, "e2e/.outbox");
rmSync(OUTBOX_DIR, { recursive: true, force: true });
// Without R2 keys the API keeps uploaded videos on disk here.
const UPLOAD_DIR = path.join(root, "e2e/.uploads");
rmSync(UPLOAD_DIR, { recursive: true, force: true });

const database = await startLocalPostgres({ name: "e2e", port: DB_PORT, persistent: false });
execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
  cwd: path.join(root, "packages/db"),
  env: { ...process.env, DATABASE_URL: database.url, DIRECT_URL: database.url },
  stdio: "inherit",
});

const run = (args: string[], env: Record<string, string>): ChildProcess =>
  spawn("pnpm", args, { cwd: root, env: { ...process.env, ...env }, stdio: "inherit" });

const children = [
  run(["--filter", "api", "exec", "tsx", "src/main.ts"], {
    NODE_ENV: "test",
    DATABASE_URL: database.url,
    JWT_SECRET: "e2e-secret-e2e-secret-e2e-secret-0123",
    PORT: String(API_PORT),
    WEB_ORIGIN: `http://localhost:${WEB_PORT}`,
    OUTBOX_DIR,
    UPLOAD_DIR,
  }),
  run(["--filter", "web", "exec", "next", "start", "--port", String(WEB_PORT)], {
    API_URL: `http://localhost:${API_PORT}`,
  }),
];

const shutdown = async () => {
  children.forEach((child) => child.kill("SIGTERM"));
  await database.stop();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
