import { prisma } from "@gc/db";
import { resetDatabase } from "@gc/db/testing";
import type { AuthResponse } from "@gc/shared";

import { buildApp } from "../src/app";
import { loadEnv } from "../src/env";
import type { OutgoingEmail } from "../src/lib/mailer";

export type TestApp = Awaited<ReturnType<typeof buildApp>>;

// Every app built here shares this inbox, so a test reads the emails its requests sent.
export const sentEmails: OutgoingEmail[] = [];

export async function createTestApp(): Promise<TestApp> {
  await resetDatabase(prisma);
  sentEmails.length = 0;
  const app = await buildApp(loadEnv(), {
    mailer: {
      send: async (email) => {
        sentEmails.push(email);
      },
    },
  });
  await app.ready();
  return app;
}

export function invitationTokenFor(email: string) {
  const sent = sentEmails.find((message) => message.to === email);
  const token = sent?.text.match(/\/invitation\/([A-Za-z0-9_-]+)/)?.[1];
  if (!token) throw new Error(`no invite email for ${email}`);
  return token;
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

type Json = Record<string, unknown>;

export async function call(app: TestApp, method: "GET" | "POST" | "PATCH", url: string, token: string, payload?: Json) {
  const response = await app.inject({ method, url: `/v1${url}`, headers: bearer(token), payload });
  return { status: response.statusCode, body: response.json() };
}

export const validBasics = (overrides: Json = {}) => ({
  isGrouped: false,
  campaignGoalType: "AUTHENTIC_CONTENT",
  campaignPromotionType: "IN_STORE_EXPERIENCE",
  niches: ["Food & Drink"],
  endedAt: "2027-01-31T00:00:00.000Z",
  description: "A slow Saturday morning around our street.",
  contentOwnershipType: "JOINT_OWNERSHIP",
  businessUsageRightTypes: ["ORGANIC_POSTS"],
  usageDurationType: "ONE_YEAR",
  sharingPersonaType: "BUSINESS",
  sharingPlatforms: ["INSTAGRAM"],
  brief: "Show the oat latte and the window seat.",
  ...overrides,
});

export const validVideoPreferences = {
  campaignVideoType: "LIFESTYLE",
  videoOrientationType: "PORTRAIT",
  videoDurationType: "TIME_60_SECONDS",
  videoQualityType: "FULL_HD_1080P",
  script: "My perfect Saturday starts here.",
};

export const validPublish = (overrides: Json = {}) => ({
  name: "A Saturday in my neighborhood",
  launchType: "immediate",
  startDate: null,
  timezone: null,
  contentDueBy: "SEVEN_DAYS_AFTER_JOINING",
  participationType: "CLOSED",
  ...overrides,
});

type DraftOptions = {
  creatorIds: string[];
  invitedBrands?: { name: string; email: string }[];
  rewards?: Json;
};

// Fills every wizard step for a campaign, ready to publish.
export async function createFilledDraft(app: TestApp, token: string, options: DraftOptions) {
  const created = await call(app, "POST", "/campaigns", token);
  const id: string = created.body.campaign.id;
  const isGrouped = Boolean(options.invitedBrands);

  await call(app, "PATCH", `/campaigns/${id}/basics`, token, validBasics({ isGrouped }));
  await call(app, "PATCH", `/campaigns/${id}/video-preferences`, token, validVideoPreferences);
  await call(app, "PATCH", `/campaigns/${id}/creator-preferences`, token, { creatorUserIds: options.creatorIds });
  if (options.invitedBrands) {
    await call(app, "PATCH", `/campaigns/${id}/brands`, token, { brands: options.invitedBrands });
  }
  const rewards = await call(app, "PATCH", `/campaigns/${id}/rewards`, token, {
    paymentType: "Fixed",
    fixedRewardCents: 30_000,
    customRewardCents: {},
    splitMode: "EQUAL",
    organizerShareCents: 0,
    ...options.rewards,
  });
  return { id, campaign: rewards.body.campaign };
}
