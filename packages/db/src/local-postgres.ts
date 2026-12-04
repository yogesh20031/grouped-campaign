import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import EmbeddedPostgres from "embedded-postgres";

const packageRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

type LocalPostgresOptions = { name: string; port: number; persistent: boolean };

export type LocalPostgres = { url: string; stop: () => Promise<void> };

// Local dev and tests use a real Postgres from the embedded-postgres package, so nothing needs installing.
export async function startLocalPostgres({
  name,
  port,
  persistent,
}: LocalPostgresOptions): Promise<LocalPostgres> {
  const databaseDir = path.join(packageRoot, ".pgdata", name);
  const server = new EmbeddedPostgres({
    databaseDir,
    user: "postgres",
    password: "postgres",
    port,
    persistent,
    onLog: () => {},
  });

  if (!existsSync(path.join(databaseDir, "PG_VERSION"))) await server.initialise();
  await server.start();

  const database = "grouped_campaign";
  const client = server.getPgClient();
  await client.connect();
  const existing = await client.query("SELECT 1 FROM pg_database WHERE datname = $1", [database]);
  if (existing.rowCount === 0) await server.createDatabase(database);
  await client.end();

  return {
    url: `postgresql://postgres:postgres@localhost:${port}/${database}`,
    stop: () => server.stop(),
  };
}
