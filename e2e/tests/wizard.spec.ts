import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import {
  invitationPathFor,
  logIn,
  logOut,
  PASSWORD,
  signUpBrand,
  signUpCreator,
  uniqueEmail,
} from "./helpers";

async function createDraft(page: Page) {
  await page.getByTestId("create-campaign-button").click();
  await page.waitForURL(/\/onboarding\/[0-9a-f-]+\/basics$/);
}

async function continueTo(page: Page, step: string) {
  await page.getByTestId("wizard-continue").click();
  await page.waitForURL(new RegExp(`/${step}$`));
}

async function fillBasics(page: Page) {
  await page.getByText("Authentic Content", { exact: true }).click();
  await page.getByText("Physical Product", { exact: true }).click();
  await page.getByTestId("physical-product-description-input").fill("Oat latte");
  await page.getByTestId("physical-product-save-btn").click();
  await expect(page.getByTestId("physical-product-url-error")).toHaveText(
    "Please enter a valid URL",
  );
  await page.getByTestId("physical-product-url-input").fill("brewlab.test/oat-latte");
  await page.getByTestId("physical-product-save-btn").click();
  await expect(page.getByTestId("physical-product-form-group")).toBeHidden();
  await page.getByText("Food & Drink", { exact: true }).click();

  await page.getByTestId("campaign-end-date-trigger").click();
  await page.getByRole("button", { name: /next month/i }).click();
  await page.getByRole("gridcell", { name: "15" }).getByRole("button").click();

  await page.getByText("Configure Your Content Usage and Rights").click();
  await page.getByText("Business-Owned", { exact: true }).click();
  await page.getByText("Organic Social Posts", { exact: true }).click();
  await page.getByText("1 year", { exact: true }).click();
  await page.getByTestId("content-usage-rights-done-button").click();

  await page
    .getByPlaceholder("Provide your campaign description")
    .fill("A day at our coffee shop.");
}

async function fillVideoPreferences(page: Page) {
  await page.getByText("Lifestyle", { exact: true }).click();
  await page.getByText("Portrait", { exact: true }).click();
  await page.getByText("30 seconds", { exact: true }).click();
  await page.getByText("Full HD (1080p)", { exact: true }).click();
  await page
    .getByPlaceholder("Provide the script for the video")
    .fill("Start at the counter, end with a sip.");
}

test("a brand builds a grouped campaign, invites a brand, splits the fee and launches it", async ({
  page,
}) => {
  const creatorName = `Maya ${Date.now()}`;
  const creatorEmail = await signUpCreator(page, { displayName: creatorName });
  await logOut(page);
  await signUpBrand(page);
  await createDraft(page);

  await expect(page.getByRole("heading", { name: "Campaign Basics Guide" })).toBeVisible();
  await page.getByTestId("grouped-campaign-switch").click();
  await expect(page.getByText("Added to your campaign: an")).toBeVisible();
  await fillBasics(page);
  await continueTo(page, "videoPreferences");

  await fillVideoPreferences(page);
  await continueTo(page, "creatorPreferences");

  await page.getByTestId(`creator-card-${creatorName}`).click();
  await expect(page.getByText("Selected Creators (1/10)")).toBeVisible();
  await continueTo(page, "inviteBrands");

  await page.getByTestId("invited-brand-0-name").fill("Bloom Florist");
  const bloomEmail = uniqueEmail("bloom");
  await page.getByTestId("invited-brand-0-email").fill(bloomEmail);
  await expect(page.getByTestId("invite-brands-summary")).toContainText(
    "2 businesses in the video",
  );
  await continueTo(page, "rewards");

  await page.getByTestId("fixed-reward-input").fill("100");
  await expect(page.getByTestId("total-creator-fee")).toHaveText("$100");
  await expect(page.getByTestId("organizer-share")).toHaveText("$50");
  await expect(page.getByTestId("invited-brand-share")).toHaveText("$50");
  await page.getByTestId("split-mode-CUSTOM").click();
  await page.getByTestId("organizer-share-input").fill("70");
  await expect(page.getByTestId("invited-brand-share")).toHaveText("$30");
  await continueTo(page, "preview");

  await expect(page.getByTestId("missing-fields")).toHaveCount(0);
  await expect(page.getByText("Bloom Florist")).toBeVisible();
  await expect(page.getByText("Oat latte · https://brewlab.test/oat-latte")).toBeVisible();
  await expect(page.getByText(/You pay \$70, invited brands \$30 each/)).toBeVisible();

  await page.getByTestId("launch-campaign-trigger").click();
  await page.getByTestId("confirm-launch-button").click();
  await expect(page.getByTestId("campaign-name-error")).toHaveText("Enter campaign name");
  await page.getByTestId("campaign-name-input").fill("Saturday on Main Street");
  await page.getByTestId("confirm-launch-button").click();

  await page.waitForURL(/\/campaigns$/);
  const row = page.getByRole("listitem").filter({ hasText: "Saturday on Main Street" });
  await expect(row).toContainText("Active");
  await expect(row).toContainText("Grouped");
  await expect(row).toContainText("$100");

  // The invited brand opens the emailed link, signs up with the invited email and joins.
  await logOut(page);
  const invitationPath = invitationPathFor(bloomEmail);
  await page.goto(invitationPath);
  await expect(page.getByTestId("invitation-title")).toHaveText(
    "Brew Lab invited you to “Saturday on Main Street”",
  );
  await expect(page.getByTestId("invitation-share")).toHaveText("$30");
  await expect(page.getByTestId("invitation-host-scripts")).toContainText("Brew Lab");
  await expect(page.getByTestId("invitation-host-scripts")).toContainText(
    "Start at the counter, end with a sip.",
  );

  await page.getByTestId("invitation-sign-up").click();
  await expect(page.getByLabel("Email")).toHaveValue(bloomEmail);
  await expect(page.getByLabel("Email")).not.toBeEditable();
  await page.getByLabel("Full name").fill("Rosa Bloom");
  await page.getByLabel("Password").fill(PASSWORD);
  await page.getByLabel("Business name").fill("Bloom Florist");
  await page.getByTestId("category-trigger").click();
  await page.getByRole("option", { name: "Coffee shop" }).click();
  await page.getByRole("button", { name: "Create account" }).click();

  await page.waitForURL(`**${invitationPath}`);
  await page.getByTestId("invitation-brief-input").fill("Show our peonies on the counter.");
  await page.getByTestId("accept-invitation").click();
  await page.waitForURL(/\/campaigns$/);
  await expect(
    page.getByRole("listitem").filter({ hasText: "Saturday on Main Street" }),
  ).toBeVisible();

  await page.goto(invitationPath);
  await expect(page.getByTestId("invitation-closed")).toHaveText("This invite has been accepted.");

  // Both brands open the overview from the card and see the same creators and brands.
  await page.goto("/campaigns");
  await page
    .getByRole("listitem")
    .filter({ hasText: "Saturday on Main Street" })
    .getByText("Creators")
    .click();
  await expect(page).toHaveURL(/\/campaigns\/overview\/[0-9a-f-]+$/);
  await expect(page.getByRole("heading", { name: "Saturday on Main Street" })).toBeVisible();
  await expect(page.getByTestId("video-review-empty")).toBeVisible();
  await expect(page.getByTestId("campaign-budget-total")).toHaveText("$100");

  await page.getByTestId("overview-tab-creators").click();
  await expect(page).toHaveURL(/\/creators$/);
  await expect(page.getByTestId(`creator-row-${creatorName}`)).toContainText("Pending");

  await page.getByTestId("overview-tab-content").click();
  await expect(page.getByTestId("content-empty")).toContainText("No campaign videos yet");

  await page.getByTestId("overview-tab-brands").click();
  const bloomRow = page.getByTestId("brand-row-Bloom Florist");
  await expect(bloomRow).toContainText("Joined");
  await expect(bloomRow).toContainText("$30");
  await expect(bloomRow).toContainText("Show our peonies on the counter.");
  const brandsUrl = page.url();

  // The picked creator sees the launched campaign with both brands' scripts and accepts it.
  await logOut(page);
  await logIn(page, creatorEmail);
  await page.waitForURL("**/creator/jobs");
  const job = page.getByRole("listitem").filter({ hasText: "Saturday on Main Street" });
  await expect(job).toContainText("Grouped · Brew Lab, Bloom Florist");
  await expect(job).toContainText("$100/video");
  await expect(job).toContainText("Start at the counter, end with a sip.");
  await expect(job).toContainText("Show our peonies on the counter.");
  await expect(job.getByTestId("job-status")).toHaveText("New");
  await job.getByTestId("accept-job").click();
  await expect(job.getByTestId("job-status")).toHaveText("Accepted");
  await expect(job.getByTestId("accept-job")).toHaveCount(0);

  // The creator uploads their video and it waits for the brands' review.
  await job.getByTestId("video-file-input").setInputFiles({
    name: "saturday.mp4",
    mimeType: "video/mp4",
    buffer: Buffer.from("a tiny stand-in for a real video file"),
  });
  await expect(job.getByTestId("video-review-status")).toHaveText("Waiting for review");
  await expect(job.getByTestId("submitted-video")).toContainText("saturday.mp4");
  await expect(job.getByTestId("job-status")).toHaveText("Video submitted");
  await expect(job.getByTestId("upload-video")).toHaveCount(0);

  await logOut(page);
  await logIn(page, bloomEmail);
  await page.waitForURL(/\/campaigns$/);
  await page.goto(brandsUrl.replace(/brands$/, "creators"));
  await expect(page.getByTestId(`creator-row-${creatorName}`)).toContainText("Active");

  // A partner brand sees the video in the Content tab and can open it.
  await page.goto(brandsUrl.replace(/brands$/, "content"));
  await page.getByTestId(`watch-video-${creatorName}`).click();
  const player = page.getByRole("dialog").getByTestId("video-player");
  await expect(player).toBeVisible();
  const playback = await page.request.get((await player.getAttribute("src")) ?? "");
  expect(playback.status()).toBe(200);
});

test("a brand can switch the list view, search and delete a draft", async ({ page }) => {
  await signUpBrand(page);
  await createDraft(page);
  await page.goto("/campaigns");

  const card = page.getByRole("listitem").filter({ hasText: "Untitled Campaign" });
  await card.hover();
  await card.getByRole("button", { name: "Campaign actions" }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await expect(page.getByText("Are you sure you want to delete this campaign?")).toBeVisible();
  await page.getByTestId("confirm-delete-campaign").click();
  await expect(page.getByTestId("campaigns-empty")).toBeVisible();

  await page.getByTestId("empty-create-campaign").click();
  await page.waitForURL(/\/basics$/);
  await page.goto("/campaigns");
  await page.getByTestId("campaign-view-list").click();
  await expect(page).toHaveURL(/view=list/);
  await expect(page.getByRole("columnheader", { name: "Videos" })).toBeVisible();

  await page.getByTestId("campaign-search").fill("nothing like this");
  await expect(page.getByText("No campaigns match “nothing like this”.")).toBeVisible();
});

test("a normal UGC campaign has no Invite Brands step and lists missing fields before launch", async ({
  page,
}) => {
  await signUpBrand(page);
  await createDraft(page);
  const basicsUrl = page.url();

  await page.goto(basicsUrl.replace(/basics$/, "inviteBrands"));
  await expect(page).toHaveURL(/\/basics$/);

  await page.goto(basicsUrl.replace(/basics$/, "preview"));
  const missing = page.getByTestId("missing-fields");
  await expect(missing).toContainText("Campaign Goal");
  await expect(missing).toContainText("Selected Creators");
  await expect(missing).not.toContainText("Invited Brands");
  await expect(page.getByTestId("launch-campaign-trigger")).toBeDisabled();

  await page.getByTestId("wizard-save-exit").click();
  await page.waitForURL(/\/campaigns$/);
  await expect(page.getByText("Untitled Campaign").first()).toBeVisible();
  await expect(page.getByText("Draft").first()).toBeVisible();
});

test("invite brands checks each email before saving", async ({ page }) => {
  await signUpBrand(page);
  await createDraft(page);
  await page.getByTestId("grouped-campaign-switch").click();
  await continueTo(page, "videoPreferences");
  await page.goto(page.url().replace(/videoPreferences$/, "inviteBrands"));

  await page.getByTestId("invited-brand-0-name").fill("Bloom Florist");
  await page.getByTestId("invited-brand-0-email").fill("not-an-email");
  await page.getByTestId("wizard-continue").click();
  await expect(page.getByTestId("invited-brand-0-email-error")).toHaveText(
    "Enter a valid email address",
  );
  await expect(page).toHaveURL(/\/inviteBrands$/);

  await page.getByTestId("add-invited-brand").click();
  await page.getByTestId("invited-brand-1-name").fill("Page Turner Books");
  await page.getByTestId("invited-brand-1-email").fill("same@e2e.test");
  await page.getByTestId("invited-brand-0-email").fill("same@e2e.test");
  await page.getByTestId("wizard-continue").click();
  await expect(page.getByText("Each brand needs a different email")).toBeVisible();
});
