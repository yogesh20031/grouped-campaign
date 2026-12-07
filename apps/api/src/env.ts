import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_SECRET: z.string().min(32, "JWT_SECRET must be at least 32 characters"),
  WEB_ORIGIN: z.string().min(1).default("http://localhost:3000"),
  // Where invite links point. Defaults to the first WEB_ORIGIN.
  WEB_URL: z.string().trim().min(1).optional().catch(undefined),
  // An empty value in .env counts as not set, so local development falls back to logging emails.
  RESEND_API_KEY: z.string().trim().min(1).optional().catch(undefined),
  // Brevo sends to any address once the EMAIL_FROM address is verified in Brevo, no domain needed.
  BREVO_API_KEY: z.string().trim().min(1).optional().catch(undefined),
  EMAIL_FROM: z
    .string()
    .trim()
    .min(1)
    .default("Veel <onboarding@resend.dev>")
    .catch("Veel <onboarding@resend.dev>"),
  OUTBOX_DIR: z.string().trim().min(1).optional().catch(undefined),
  // Cloudflare R2 holds creators' videos. All four must be set; without them local runs keep videos
  // on disk under UPLOAD_DIR and production turns uploads off.
  R2_ACCOUNT_ID: z.string().trim().min(1).optional().catch(undefined),
  R2_ACCESS_KEY_ID: z.string().trim().min(1).optional().catch(undefined),
  R2_SECRET_ACCESS_KEY: z.string().trim().min(1).optional().catch(undefined),
  R2_BUCKET: z.string().trim().min(1).optional().catch(undefined),
  UPLOAD_DIR: z.string().trim().min(1).default(".uploads").catch(".uploads"),
  // Where browsers reach this API, for the local upload links. Defaults to localhost on PORT.
  API_PUBLIC_URL: z.string().trim().min(1).optional().catch(undefined),
});

export type Env = z.infer<typeof envSchema>;

export const webUrlOf = (env: Env) =>
  (env.WEB_URL ?? env.WEB_ORIGIN.split(",")[0] ?? "").trim().replace(/\/$/, "");

// Reads and checks the environment once at startup. Any problem stops the API from booting, with
// every bad variable listed, instead of failing later on the first request that needs it.
export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const problems = parsed.error.issues.map(
      (issue) => `${issue.path.join(".")}: ${issue.message}`,
    );
    throw new Error(`Invalid environment:\n${problems.join("\n")}`);
  }
  return parsed.data;
}
