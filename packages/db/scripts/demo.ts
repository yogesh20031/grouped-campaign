import { execFileSync, spawn } from "node:child_process";
import type { ChildProcess } from "node:child_process";
import { connect } from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { startLocalPostgres } from "../src/local-postgres";

// One command for the whole app: database, tables, demo data, API and web app, all in dev mode so
// code changes reload. Uses the `pnpm db:start` database if it's already running.
// `pnpm demo --reset` wipes the database first for a clean run-through.
const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const repoRoot = path.resolve(packageRoot, "../..");
const shouldReset = process.argv.includes("--reset");
const seedPassword = process.env.SEED_PASSWORD ?? "demo1234";

const DB_PORT = 5433;
const isPortOpen = () =>
  new Promise<boolean>((resolve) => {
    const socket = connect(DB_PORT, "localhost");
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => resolve(false));
  });

// Reuse a database already started with `pnpm db:start`; only stop it on exit if this script started it.
const database = (await isPortOpen())
  ? { url: `postgresql://postgres:postgres@localhost:${DB_PORT}/grouped_campaign`, stop: async () => {} }
  : await startLocalPostgres({ name: "dev", port: DB_PORT, persistent: true });
const dbEnv = { ...process.env, DATABASE_URL: database.url, DIRECT_URL: database.url, SEED_PASSWORD: seedPassword };

const prisma = (args: string[]) =>
  execFileSync("pnpm", ["exec", "prisma", ...args], { cwd: packageRoot, env: dbEnv, stdio: "inherit" });
const seed = (file: string) =>
  execFileSync("pnpm", ["exec", "tsx", file], { cwd: packageRoot, env: dbEnv, stdio: "inherit" });

prisma(["generate"]);
prisma(shouldReset ? ["migrate", "reset", "--force", "--skip-seed"] : ["migrate", "deploy"]);
seed("prisma/seed.ts");
seed("prisma/seed-demo.ts");

const run = (args: string[], env: Record<string, string>): ChildProcess =>
  spawn("pnpm", args, { cwd: repoRoot, env: { ...process.env, ...env }, stdio: "inherit" });

// Values set here win over apps/api/.env, which stays optional and is only needed for email or R2 keys.
const children = [
  run(["--filter", "api", "exec", "tsx", "watch", "--env-file-if-exists=.env", "src/main.ts"], {
    DATABASE_URL: database.url,
    JWT_SECRET: process.env.JWT_SECRET ?? "local-demo-secret-local-demo-secret-0123",
    PORT: "4000",
    WEB_ORIGIN: "http://localhost:3000",
    UPLOAD_DIR: process.env.UPLOAD_DIR ?? ".uploads",
  }),
  // DEMO_MODE fills in Mirae's login on the creator phone, so switching to the creator is one tap.
  run(["--filter", "web", "dev"], { API_URL: "http://localhost:4000", DEMO_MODE: "true", SEED_PASSWORD: seedPassword }),
];

process.stdout.write(
  [
    "",
    "Demo is starting on http://localhost:3000",
    `Password for every account: ${seedPassword}`,
    "  Organizer brand: brewlab@demo.test",
    "  Invited brands:  bella@demo.test, page@demo.test, bloom@demo.test",
    "  Creators:        mirae@demo.test (filled in on the login phone), maya@demo.test, leo@demo.test, aisha@demo.test",
    "  Bella's invite:  http://localhost:3000/invitation/demo-bella-invite",
    "Invite emails are printed in this log. Ctrl+C stops everything.",
    "",
  ].join("\n"),
);

const shutdown = async () => {
  children.forEach((child) => child.kill("SIGTERM"));
  await database.stop();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
