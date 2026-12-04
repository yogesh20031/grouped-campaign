import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@gc/db";

import { bearer, brandSignUp, createTestApp, creatorSignUp, signUp, TEST_PASSWORD } from "./helpers";
import type { TestApp } from "./helpers";

let app: TestApp;

beforeEach(async () => {
  app = await createTestApp();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("sign up", () => {
  it("creates a brand on the Starter plan when it signs up on its own", async () => {
    const { token, user } = await signUp(app, brandSignUp());
    expect(token).toBeTruthy();
    expect(user).toMatchObject({
      email: "sam@brewlab.test",
      role: "BUSINESS",
      business: { name: "Brew Lab", category: "Coffee shop", planType: "STARTER" },
      creator: null,
    });
  });

  it("creates a creator with an empty wallet", async () => {
    const { user } = await signUp(app, creatorSignUp());
    expect(user).toMatchObject({ role: "CREATOR", creator: { displayName: "Maya", planType: "FREE" } });
    const wallet = await prisma.wallet.findUnique({ where: { creatorUserId: user.id } });
    expect(wallet?.balanceCents).toBe(0);
  });

  it("never stores the password itself", async () => {
    const { user } = await signUp(app, brandSignUp());
    const stored = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
    expect(stored.passwordHash).not.toContain(TEST_PASSWORD);
  });

  it("rejects an email that is already used", async () => {
    await signUp(app, brandSignUp());
    const response = await app.inject({
      method: "POST",
      url: "/v1/auth/sign-up",
      payload: brandSignUp({ email: "SAM@brewlab.test" }),
    });
    expect(response.statusCode).toBe(409);
    expect(response.json().error.fields.email).toBeTruthy();
  });

  it("reports which fields are wrong", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/v1/auth/sign-up",
      payload: brandSignUp({ email: "not-an-email", password: "short" }),
    });
    expect(response.statusCode).toBe(400);
    expect(Object.keys(response.json().error.fields).sort()).toEqual(["email", "password"]);
  });
});

describe("login", () => {
  it("returns a token that works on /me", async () => {
    await signUp(app, brandSignUp());
    const login = await app.inject({
      method: "POST",
      url: "/v1/auth/login",
      payload: { email: "sam@brewlab.test", password: TEST_PASSWORD },
    });
    expect(login.statusCode).toBe(200);

    const me = await app.inject({ method: "GET", url: "/v1/me", headers: bearer(login.json().token) });
    expect(me.json().user.business.name).toBe("Brew Lab");
  });

  it("gives the same error for a wrong password and an unknown email", async () => {
    await signUp(app, brandSignUp());
    const wrongPassword = await app.inject({
      method: "POST",
      url: "/v1/auth/login",
      payload: { email: "sam@brewlab.test", password: "wrong-password" },
    });
    const unknownEmail = await app.inject({
      method: "POST",
      url: "/v1/auth/login",
      payload: { email: "nobody@brewlab.test", password: TEST_PASSWORD },
    });
    expect(wrongPassword.statusCode).toBe(401);
    expect(unknownEmail.json()).toEqual(wrongPassword.json());
  });
});

describe("/me", () => {
  it("needs a token", async () => {
    const response = await app.inject({ method: "GET", url: "/v1/me" });
    expect(response.statusCode).toBe(401);
  });

  it("rejects a made-up token", async () => {
    const response = await app.inject({ method: "GET", url: "/v1/me", headers: bearer("not.a.token") });
    expect(response.statusCode).toBe(401);
  });
});
