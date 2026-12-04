import { buildApp } from "./app";
import { loadEnv } from "./env";

const env = loadEnv();
const app = await buildApp(env);

// Render routes traffic to 0.0.0.0, not localhost.
await app.listen({ port: env.PORT, host: "0.0.0.0" });
