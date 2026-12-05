import Fastify from "fastify";
import { afterEach, describe, expect, it, vi } from "vitest";

import { loadEnv } from "../src/env";
import { createMailer, parseSender } from "../src/lib/mailer";

const baseEnv = {
  DATABASE_URL: "postgresql://unused",
  JWT_SECRET: "x".repeat(32),
};

const email = { to: "partner@example.com", subject: "Hi", html: "<p>Hi</p>", text: "Hi" };

describe("parseSender", () => {
  it("splits a display name from the address", () => {
    expect(parseSender("Veel <invites@example.com>")).toEqual({
      name: "Veel",
      email: "invites@example.com",
    });
  });

  it("accepts a bare address", () => {
    expect(parseSender("invites@example.com")).toEqual({ email: "invites@example.com" });
  });

  it("drops quotes around the name", () => {
    expect(parseSender('"Veel Team" <invites@example.com>')).toEqual({
      name: "Veel Team",
      email: "invites@example.com",
    });
  });
});

describe("Brevo mailer", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("is used when BREVO_API_KEY is set, even with a Resend key", async () => {
    const fetchMock = vi.fn(
      async (_url: string, _init: RequestInit) => new Response("{}", { status: 201 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    const env = loadEnv({
      ...baseEnv,
      BREVO_API_KEY: "brevo-key",
      RESEND_API_KEY: "re_key",
      EMAIL_FROM: "Veel <invites@example.com>",
    });

    await createMailer(env, Fastify().log).send(email);

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0] ?? [];
    expect(url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(new Headers(init?.headers).get("api-key")).toBe("brevo-key");
    expect(JSON.parse(String(init?.body))).toEqual({
      sender: { name: "Veel", email: "invites@example.com" },
      to: [{ email: "partner@example.com" }],
      subject: "Hi",
      htmlContent: "<p>Hi</p>",
      textContent: "Hi",
    });
  });

  it("throws with Brevo's reason when it refuses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response('{"message":"sender not valid"}', { status: 400 })),
    );
    const env = loadEnv({ ...baseEnv, BREVO_API_KEY: "brevo-key" });

    await expect(createMailer(env, Fastify().log).send(email)).rejects.toThrow(
      'Brevo refused the email (400): {"message":"sender not valid"}',
    );
  });
});
