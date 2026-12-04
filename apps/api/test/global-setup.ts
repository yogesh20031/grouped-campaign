import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { startLocalPostgres } from "@gc/db/testing";

const TEST_PORT = 5434;
const dbPackage = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../packages/db");

export default async function setup() {
  const database = await startLocalPostgres({ name: "test", port: TEST_PORT, persistent: false });
  execFileSync("pnpm", ["exec", "prisma", "migrate", "deploy"], {
    cwd: dbPackage,
    env: { ...process.env, DATABASE_URL: database.url, DIRECT_URL: database.url },
    stdio: "pipe",
  });
  return () => database.stop();
}
