import { expect, test } from "@playwright/test";

import { logIn, logOut, signUpBrand, signUpCreator } from "./helpers";

test("a brand signs up, lands on Campaigns, logs out and logs back in", async ({ page }) => {
  const email = await signUpBrand(page);
  await expect(page.getByRole("heading", { name: "Campaigns" })).toBeVisible();
  await expect(page.getByText("Brew Lab")).toBeVisible();

  await logOut(page);
  await logIn(page, email);
  await expect(page).toHaveURL(/\/campaigns$/);
});

test("a creator signs up and lands on Jobs", async ({ page }) => {
  await signUpCreator(page);
  await expect(page.getByRole("heading", { name: "My Collabs" })).toBeVisible();
  await expect(page.getByText("No collabs yet")).toBeVisible();
});

test("a creator cannot open brand pages", async ({ page }) => {
  await signUpCreator(page);
  await page.goto("/campaigns");
  await expect(page).toHaveURL(/\/creator\/jobs$/);
});

test("signed-out visitors are sent to the login page", async ({ page }) => {
  await page.goto("/campaigns");
  await expect(page).toHaveURL(/\/login$/);
});

test("sign up shows which fields are wrong and keeps what was typed", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByTestId("brand-auth").getByLabel("Full name").fill("Maya Brew");
  await page.getByTestId("brand-auth").getByLabel("Email").fill("not-an-email");
  await page.getByTestId("brand-auth").getByLabel("Password").fill("short");
  await page.getByTestId("brand-auth").getByLabel("Business name").fill("Brew Lab");
  await page.getByTestId("brand-auth").getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter a valid email address")).toBeVisible();
  await expect(page.getByText("Password must be at least 8 characters")).toBeVisible();
  await expect(page.getByTestId("category-error")).toBeVisible();

  await expect(page.getByTestId("brand-auth").getByLabel("Full name")).toHaveValue("Maya Brew");
  await expect(page.getByTestId("brand-auth").getByLabel("Email")).toHaveValue("not-an-email");
  await expect(page.getByTestId("brand-auth").getByLabel("Password")).toHaveValue("short");
  await expect(page.getByTestId("brand-auth").getByLabel("Business name")).toHaveValue("Brew Lab");
});

test("login rejects a wrong password", async ({ page }) => {
  const email = await signUpBrand(page);
  await logOut(page);
  await page.goto("/login");
  await page.getByTestId("brand-auth").getByLabel("Email").fill(email);
  await page.getByTestId("brand-auth").getByLabel("Password").fill("wrong-password");
  await page.getByTestId("brand-auth").getByRole("button", { name: "Log in" }).click();
  await expect(page.getByText("Wrong email or password.")).toBeVisible();
  await expect(page.getByTestId("brand-auth").getByLabel("Email")).toHaveValue(email);
});
