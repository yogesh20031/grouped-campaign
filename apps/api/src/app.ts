import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import Fastify from "fastify";
import { ZodError } from "zod";

import { webUrlOf } from "./env";
import type { Env } from "./env";
import { AppError } from "./lib/errors";
import { createMailer } from "./lib/mailer";
import type { Mailer } from "./lib/mailer";
import { authRoutes } from "./routes/auth";
import { campaignRoutes } from "./routes/campaigns";
import { creatorRoutes } from "./routes/creators";
import { invitationRoutes } from "./routes/invitations";
import { jobRoutes } from "./routes/jobs";

type AppDependencies = { mailer?: Mailer };

export async function buildApp(env: Env, dependencies: AppDependencies = {}) {
  const app = Fastify({ logger: env.NODE_ENV !== "test" });

  await app.register(cors, { origin: env.WEB_ORIGIN.split(",").map((origin) => origin.trim()) });
  await app.register(jwt, { secret: env.JWT_SECRET });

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
  await app.register(campaignRoutes, { prefix: "/v1", mailer, webUrl: webUrlOf(env) });
  await app.register(invitationRoutes, { prefix: "/v1" });
  await app.register(creatorRoutes, { prefix: "/v1" });
  await app.register(jobRoutes, { prefix: "/v1" });

  return app;
}
