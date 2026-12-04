import { prisma } from "@gc/db";
import { resetDatabase } from "@gc/db/testing";
import type { AuthResponse } from "@gc/shared";

import { buildApp } from "../src/app";
import { loadEnv } from "../src/env";

export type TestApp = Awaited<ReturnType<typeof buildApp>>;

export async function createTestApp(): Promise<TestApp> {
  await resetDatabase(prisma);
  const app = await buildApp(loadEnv());
  await app.ready();
  return app;
}

export const TEST_PASSWORD = "correct-horse-battery";

export const brandSignUp = (overrides: Record<string, unknown> = {}) => ({
  role: "BUSINESS",
  fullName: "Sam Brewer",
  email: "sam@brewlab.test",
  password: TEST_PASSWORD,
  businessName: "Brew Lab",
  category: "Coffee shop",
  ...overrides,
});

export const creatorSignUp = (overrides: Record<string, unknown> = {}) => ({
  role: "CREATOR",
  fullName: "Maya Chen",
  email: "maya@creator.test",
  password: TEST_PASSWORD,
  displayName: "Maya",
  location: "Kathmandu",
  niches: ["Food & Drink"],
  platforms: ["Instagram"],
  ...overrides,
});

export async function signUp(app: TestApp, payload: Record<string, unknown>): Promise<AuthResponse> {
  const response = await app.inject({ method: "POST", url: "/v1/auth/sign-up", payload });
  if (response.statusCode !== 201) throw new Error(`sign-up failed: ${response.body}`);
  return response.json();
}

export const bearer = (token: string) => ({ authorization: `Bearer ${token}` });
