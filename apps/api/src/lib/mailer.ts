import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { FastifyBaseLogger } from "fastify";

import type { Env } from "../env";

export type OutgoingEmail = { to: string; subject: string; html: string; text: string };

export type Mailer = { send: (email: OutgoingEmail) => Promise<void> };

const RESEND_URL = "https://api.resend.com/emails";
const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

// Picks how emails go out: Brevo if its key is set, else Resend, else nowhere (logged only).
export function createMailer(env: Env, log: FastifyBaseLogger): Mailer {
  if (env.BREVO_API_KEY) return brevoMailer(env.BREVO_API_KEY, env.EMAIL_FROM);
  if (env.RESEND_API_KEY) return resendMailer(env.RESEND_API_KEY, env.EMAIL_FROM);

  // Without a Resend key nothing leaves the machine: the email goes to the API log, and to OUTBOX_DIR
  // when set, which is how the browser tests read invite links.
  return {
    async send(email) {
      log.info(
        { to: email.to, subject: email.subject },
        `Email not sent (no RESEND_API_KEY):\n${email.text}`,
      );
      if (!env.OUTBOX_DIR) return;
      await mkdir(env.OUTBOX_DIR, { recursive: true });
      await writeFile(
        path.join(env.OUTBOX_DIR, `${Date.now()}-${randomUUID()}.json`),
        JSON.stringify(email),
      );
    },
  };
}

export function parseSender(from: string) {
  const match = /^(.*)<([^<>]+)>\s*$/.exec(from.trim());
  if (!match) return { email: from.trim() };
  const name = (match[1] ?? "").trim().replace(/^"|"$/g, "");
  const email = (match[2] ?? "").trim();
  return name ? { name, email } : { email };
}

function brevoMailer(apiKey: string, from: string): Mailer {
  const sender = parseSender(from);
  return {
    async send(email) {
      const response = await fetch(BREVO_URL, {
        method: "POST",
        headers: {
          "api-key": apiKey,
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          sender,
          to: [{ email: email.to }],
          subject: email.subject,
          htmlContent: email.html,
          textContent: email.text,
        }),
      });
      if (!response.ok) {
        throw new Error(`Brevo refused the email (${response.status}): ${await response.text()}`);
      }
    },
  };
}

function resendMailer(apiKey: string, from: string): Mailer {
  return {
    async send(email) {
      const response = await fetch(RESEND_URL, {
        method: "POST",
        headers: { authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
        body: JSON.stringify({
          from,
          to: [email.to],
          subject: email.subject,
          html: email.html,
          text: email.text,
        }),
      });
      if (!response.ok) {
        throw new Error(`Resend refused the email (${response.status}): ${await response.text()}`);
      }
    },
  };
}
