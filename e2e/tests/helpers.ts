import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Locator, Page } from "@playwright/test";

export const PASSWORD = "correct-horse-battery";

let counter = 0;
export const uniqueEmail = (name: string) => `${name}-${Date.now()}-${counter++}@e2e.test`;

type BrandDetails = { fullName?: string; businessName?: string; category?: string; email?: string };

export async function signUpBrand(page: Page, details: BrandDetails = {}) {
  const email = details.email ?? uniqueEmail("brand");
  await page.goto("/sign-up");
  const form = page.getByTestId("brand-auth");
  await form.getByLabel("Full name").fill(details.fullName ?? "Sam Brewer");
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByLabel("Business name").fill(details.businessName ?? "Brew Lab");
  await page.getByTestId("category-trigger").click();
  await page.getByRole("option", { name: details.category ?? "Coffee shop" }).click();
  await form.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/campaigns");
  return email;
}

type CreatorDetails = { fullName?: string; displayName?: string; email?: string };

export async function signUpCreator(page: Page, details: CreatorDetails = {}) {
  const email = details.email ?? uniqueEmail("creator");
  await page.goto("/creator-login");
  const phone = page.getByTestId("creator-auth");
  await phone.getByRole("button", { name: "Sign up" }).click();
  await phone.getByLabel("Full name").fill(details.fullName ?? "Maya Chen");
  await phone.getByLabel("Email").fill(email);
  await phone.getByLabel("Password").fill(PASSWORD);
  await phone.getByLabel("Display name").fill(details.displayName ?? "Maya");
  await phone.getByLabel("Location").fill("Kathmandu");
  await phone.getByRole("group", { name: "Niche" }).getByRole("button", { name: "Food & Drink" }).click();
  await phone.getByRole("group", { name: "Social Platform" }).getByRole("button", { name: "Instagram" }).click();
  await phone.getByRole("button", { name: "Create account" }).click();
  await page.waitForURL("**/creator/jobs");
  return email;
}

export async function logOut(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("**/login");
}

// Brands log in with the main form. Creators use the creator app's login, which the phone beside
// the brand screens shows in a frame; the tests open it directly.
export async function logIn(page: Page, email: string) {
  await page.goto("/login");
  await fillLogin(page.getByTestId("brand-auth"), email);
}

export async function logInCreator(page: Page, email: string) {
  await page.goto("/creator-login");
  await fillLogin(page.getByTestId("creator-auth"), email);
}

async function fillLogin(form: Locator, email: string) {
  await form.getByLabel("Email").fill(email);
  await form.getByLabel("Password").fill(PASSWORD);
  await form.getByRole("button", { name: "Log in" }).click();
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
