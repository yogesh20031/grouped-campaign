import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import Fastify from "fastify";
import { ZodError } from "zod";

import { webUrlOf } from "./env";
import type { Env } from "./env";
import { AppError } from "./lib/errors";
import { createMailer } from "./lib/mailer";
import type { Mailer } from "./lib/mailer";
import { createStorage } from "./lib/storage";
import { authRoutes } from "./routes/auth";
import { businessRoutes } from "./routes/businesses";
import { campaignRoutes } from "./routes/campaigns";
import { creatorRoutes } from "./routes/creators";
import { invitationRoutes } from "./routes/invitations";
import { jobRoutes } from "./routes/jobs";
import { planRoutes } from "./routes/plans";
import { reviewRoutes } from "./routes/reviews";
import { localStorageRoutes } from "./routes/storage";

type AppDependencies = { mailer?: Mailer };

export async function buildApp(env: Env, dependencies: AppDependencies = {}) {
  const app = Fastify({ logger: env.NODE_ENV !== "test" });

  await app.register(cors, {
    origin: env.WEB_ORIGIN.split(",").map((origin) => origin.trim()),
    // PUT is for the browser sending a video to local storage; R2 has its own CORS rule.
    methods: ["GET", "HEAD", "POST", "PUT"],
  });
  await app.register(jwt, { secret: env.JWT_SECRET });

  // One place turns every thrown error into the API's error shape: { error: { code, message, fields? } }.
  // Zod errors become 400 with per-field messages, AppErrors keep their own status, anything else is a 500.
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof ZodError) {
      const fields = Object.fromEntries(
        error.issues.map((issue) => [issue.path.join("."), issue.message]),
      );
      return reply.code(400).send({
        error: { code: "VALIDATION", message: "Please check the highlighted fields.", fields },
      });
    }
    if (error instanceof AppError) {
      return reply
        .code(error.status)
        .send({ error: { code: error.code, message: error.message, fields: error.fields } });
    }
    app.log.error(error);
    return reply
      .code(500)
      .send({ error: { code: "INTERNAL", message: "Something went wrong. Please try again." } });
  });

  app.get("/health", async () => ({ status: "ok" }));
  await app.register(authRoutes, { prefix: "/v1" });
  const mailer = dependencies.mailer ?? createMailer(env, app.log);
  const { storage, local } = createStorage(env);
  await app.register(campaignRoutes, { prefix: "/v1", mailer, webUrl: webUrlOf(env), storage });
  await app.register(businessRoutes, { prefix: "/v1" });
  await app.register(invitationRoutes, { prefix: "/v1" });
  await app.register(creatorRoutes, { prefix: "/v1" });
  await app.register(jobRoutes, { prefix: "/v1", storage });
  await app.register(reviewRoutes, { prefix: "/v1", storage });
  await app.register(planRoutes, { prefix: "/v1" });
  if (local) await app.register(localStorageRoutes, { prefix: "/v1", local });

  return app;
}
