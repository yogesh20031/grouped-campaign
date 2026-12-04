import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Page } from "@playwright/test";

export const PASSWORD = "correct-horse-battery";

let counter = 0;
export const uniqueEmail = (name: string) => `${name}-${Date.now()}-${counter++}@e2e.test`;

type BrandDetails = { fullName?: string; businessName?: string; category?: string; email?: string };

export async function signUpBrand(page: Page, details: BrandDetails = {}) {
  const email = details.email ?? uniqueEmail("brand");
  await page.goto("/sign-up");
  await page.getByLabel("Full name").fill(details.fullName ?? "Sam Brewer");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByLabel("Business name").fill(details.businessName ?? "Brew Lab");
  await page.getByTestId("category-trigger").click();
  await page.getByRole("option", { name: details.category ?? "Coffee shop" }).click();
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/campaigns");
  return email;
}

type CreatorDetails = { fullName?: string; displayName?: string; email?: string };

export async function signUpCreator(page: Page, details: CreatorDetails = {}) {
  const email = details.email ?? uniqueEmail("creator");
  await page.goto("/sign-up");
  await page.getByRole("radio", { name: /Creator/ }).click();
  await page.getByLabel("Full name").fill(details.fullName ?? "Maya Chen");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByLabel("Display name").fill(details.displayName ?? "Maya");
  await page.getByLabel("Location").fill("Kathmandu");
  await page.getByRole("group", { name: "Niche" }).getByRole("button", { name: "Food & Drink" }).click();
  await page.getByRole("group", { name: "Social Platform" }).getByRole("button", { name: "Instagram" }).click();
  await page.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/creator/jobs");
  return email;
}

export async function logOut(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/login");
}

export async function logIn(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByRole("button", { name: "Log in" }).click();
}

const OUTBOX_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.outbox");

// Reads the invite link from the email the API wrote to the outbox (start-stack.ts sets OUTBOX_DIR).
export function invitationPathFor(email: string) {
  const files = readdirSync(OUTBOX_DIR, { withFileTypes: true }).filter((file) => file.name.endsWith(".json"));
  for (const file of files) {
    const message: unknown = JSON.parse(readFileSync(path.join(OUTBOX_DIR, file.name), "utf8"));
    if (typeof message !== "object" || message === null || !("to" in message) || !("text" in message)) continue;
    if (message.to !== email || typeof message.text !== "string") continue;
    const match = message.text.match(/\/invitation\/[A-Za-z0-9_-]+/);
    if (match) return match[0];
  }
  throw new Error(`No invite email for ${email}`);
}
