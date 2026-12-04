import { startLocalPostgres } from "../src/local-postgres";

const DEV_PORT = 5433;

const database = await startLocalPostgres({ name: "dev", port: DEV_PORT, persistent: true });
process.stdout.write(`Local Postgres is running.\nDATABASE_URL=${database.url}\nPress Ctrl+C to stop.\n`);

const shutdown = async () => {
  await database.stop();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
