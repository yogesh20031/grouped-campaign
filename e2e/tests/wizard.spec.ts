import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

import {
  invitationPathFor,
  logIn,
  logInCreator,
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

// The creator's list links each collab to its detail screen, where they accept and upload.
async function openCollab(page: Page, campaignName: string) {
  await page.getByRole("link").filter({ hasText: campaignName }).click();
  await page.waitForURL(/\/creator\/jobs\/[0-9a-f-]+$/);
  return page.getByTestId("collab-detail");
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
  // This test runs the whole grouped flow, from the wizard to the creator being paid.
  test.setTimeout(90_000);
  const creatorName = `Maya ${Date.now()}`;
  const creatorEmail = await signUpCreator(page, { displayName: creatorName });
  await logOut(page);
  const organizerEmail = await signUpBrand(page);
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
  await expect(page.getByText(/^Bloom Florist \(/)).toBeVisible();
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

  // The invited brand has no account yet, so the emailed link goes straight to sign up.
  await logOut(page);
  const invitationPath = invitationPathFor(bloomEmail);
  await page.goto(invitationPath);
  await page.waitForURL(/\/sign-up\?invitation=/);
  await expect(page.getByTestId("sign-up-subtitle")).toContainText(
    "Brew Lab invited you to “Saturday on Main Street”.",
  );
  await expect(page.getByTestId("brand-auth").getByLabel("Email")).toHaveValue(bloomEmail);
  await expect(page.getByTestId("brand-auth").getByLabel("Email")).not.toBeEditable();
  await page.getByTestId("brand-auth").getByLabel("Full name").fill("Rosa Bloom");
  await page.getByTestId("brand-auth").getByLabel("Password").fill(PASSWORD);
  await page.getByTestId("brand-auth").getByLabel("Business name").fill("Bloom Florist");
  await page.getByTestId("category-trigger").click();
  await page.getByRole("option", { name: "Coffee shop" }).click();
  await page.getByTestId("brand-auth").getByRole("button", { name: "Create account" }).click();

  await page.waitForURL(`**${invitationPath}`);
  await expect(page.getByTestId("invitation-title")).toHaveText(
    "Brew Lab invited you to “Saturday on Main Street”",
  );
  await expect(page.getByTestId("invitation-share")).toHaveText("$30");
  await expect(page.getByTestId("invitation-host-scripts")).toContainText("Brew Lab");
  await expect(page.getByTestId("invitation-host-scripts")).toContainText(
    "Start at the counter, end with a sip.",
  );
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
  await logInCreator(page, creatorEmail);
  await page.waitForURL("**/creator/jobs");
  const card = page.getByRole("listitem").filter({ hasText: "Saturday on Main Street" });
  await expect(card).toContainText("Grouped · Brew Lab, Bloom Florist");
  await expect(card).toContainText("$100/ video");
  await expect(card.getByTestId("job-status")).toHaveText("New");
  const job = await openCollab(page, "Saturday on Main Street");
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
  await expect(job.getByTestId("job-status")).toHaveText("In review");
  await expect(job.getByTestId("upload-video")).toHaveCount(0);

  await logOut(page);
  await logIn(page, bloomEmail);
  await page.waitForURL(/\/campaigns$/);
  await page.goto(brandsUrl.replace(/brands$/, "creators"));
  await expect(page.getByTestId(`creator-row-${creatorName}`)).toContainText("Active");

  // The partner brand opens the review screen from the Content tab and asks for changes.
  await page.goto(brandsUrl.replace(/brands$/, "content"));
  await page.getByTestId(`review-video-${creatorName}`).click();
  await page.waitForURL(/\/campaigns\/review\/[0-9a-f-]+$/);
  const reviewUrl = page.url();
  await expect(page.getByTestId("review-status")).toHaveText("Pending Review");
  const player = page.getByTestId("review-player").locator("video");
  const playback = await page.request.get((await player.getAttribute("src")) ?? "");
  expect(playback.status()).toBe(200);
  await page.getByRole("button", { name: "Ask for Revision" }).click();
  await page.getByTestId("revision-message").fill("Show the peonies up close.");
  await page.getByTestId("revision-submit").click();
  await expect(page.getByTestId("review-status")).toHaveText("Revision Requested");

  // The creator reads the request and uploads a new version.
  await logOut(page);
  await logInCreator(page, creatorEmail);
  await page.waitForURL("**/creator/jobs");
  await openCollab(page, "Saturday on Main Street");
  await expect(job.getByTestId("video-review-status")).toHaveText("Changes requested");
  await expect(job).toContainText("Show the peonies up close.");
  await job.getByTestId("video-file-input").setInputFiles({
    name: "saturday-v2.mp4",
    mimeType: "video/mp4",
    buffer: Buffer.from("a second tiny stand-in for a real video file"),
  });
  await expect(job.getByTestId("video-review-status")).toHaveText("Waiting for review");
  await expect(job.getByTestId("submitted-video")).toContainText("Version 2");

  // Each brand approves, then pays its half of the $100 reward.
  for (const brandEmail of [bloomEmail, organizerEmail]) {
    await logOut(page);
    await logIn(page, brandEmail);
    await page.waitForURL(/\/campaigns$/);
    await page.goto(reviewUrl);
    await expect(page.getByTestId("review-status")).toHaveText("Pending Review");
    await page.getByTestId("approve-video").click();
    await expect(page.getByTestId("review-status")).toHaveText("Approved");
    await expect(page.getByTestId("payment-required")).toBeVisible();
    await page.getByTestId("pay-video").click();
    await expect(page.getByTestId("review-status")).toHaveText("Paid");
    const download = page.getByTestId("download-video");
    const file = await page.request.get((await download.getAttribute("href")) ?? "");
    expect(file.headers()["content-disposition"]).toContain("saturday-v2.mp4");
  }
  await expect(page.getByLabel("Brand approvals")).toContainText(
    "Every brand has paid, so the creator has been paid.",
  );

  // The organizer shares the paid video to socials (posting is mocked).
  await page.getByRole("button", { name: "Share", exact: true }).click();
  const shareDialog = page.getByRole("dialog");
  await shareDialog.getByRole("button", { name: "Select brewlab", exact: true }).first().click();
  await shareDialog.getByTestId("video-share-submit").click();
  await expect(page.getByTestId("video-shares")).toContainText("Instagram");

  // Bloom joined on the Free plan, so Share asks it to buy a plan first.
  await logOut(page);
  await logIn(page, bloomEmail);
  await page.waitForURL(/\/campaigns$/);
  await page.goto(reviewUrl);
  await page.getByTestId("share-video-locked").click();
  await expect(page.getByRole("dialog")).toContainText("Upgrade your plan to access this feature.");
  await page.getByTestId("upgrade-plan").click();
  await page.waitForURL(/\/plans\?next=/);
  await page.getByTestId("buy-plan-STARTER").click();
  await page.waitForURL(reviewUrl);
  await expect(page.getByTestId("share-video-locked")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Share", exact: true })).toBeVisible();

  await logOut(page);
  await logInCreator(page, creatorEmail);
  await page.waitForURL("**/creator/jobs");
  await openCollab(page, "Saturday on Main Street");
  await expect(job.getByTestId("job-status")).toHaveText("Paid");
  await expect(job.getByTestId("video-paid")).toContainText("$92.50");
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

test("a brand rejects a video with reasons and the creator sees why", async ({ page }) => {
  test.setTimeout(60_000);
  const creatorName = `Leo ${Date.now()}`;
  const creatorEmail = await signUpCreator(page, { displayName: creatorName });
  await logOut(page);
  const brandEmail = await signUpBrand(page);
  await createDraft(page);
  await fillBasics(page);
  await continueTo(page, "videoPreferences");
  await fillVideoPreferences(page);
  await continueTo(page, "creatorPreferences");
  await page.getByTestId(`creator-card-${creatorName}`).click();
  await continueTo(page, "rewards");
  await page.getByTestId("fixed-reward-input").fill("80");
  await continueTo(page, "preview");
  await page.getByTestId("launch-campaign-trigger").click();
  await page.getByTestId("campaign-name-input").fill("Sunday market");
  await page.getByTestId("confirm-launch-button").click();
  await page.waitForURL(/\/campaigns$/);

  await logOut(page);
  await logInCreator(page, creatorEmail);
  await page.waitForURL("**/creator/jobs");
  const job = await openCollab(page, "Sunday market");
  await job.getByTestId("accept-job").click();
  await job.getByTestId("video-file-input").setInputFiles({
    name: "market.mp4",
    mimeType: "video/mp4",
    buffer: Buffer.from("a tiny stand-in for a real video file"),
  });
  await expect(job.getByTestId("video-review-status")).toHaveText("Waiting for review");

  await logOut(page);
  await logIn(page, brandEmail);
  await page.waitForURL(/\/campaigns$/);
  await page
    .getByRole("listitem")
    .filter({ hasText: "Sunday market" })
    .getByText("Creators")
    .click();
  await page.getByTestId("overview-tab-content").click();
  await page.getByTestId(`review-video-${creatorName}`).click();
  await page.waitForURL(/\/campaigns\/review\/[0-9a-f-]+$/);

  await page.getByRole("button", { name: "Reject" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByTestId("reject-submit").click();
  await expect(dialog.getByRole("alert")).toHaveText("Select at least one reason");
  await dialog.getByTestId("reject-reason-LOW_QUALITY").click();
  await dialog.getByTestId("reject-reason-OTHERS").click();
  await dialog.getByTestId("reject-other-reason").fill("The stall is closed in the video.");
  await dialog.getByTestId("reject-submit").click();
  await expect(page.getByTestId("review-status")).toHaveText("Rejected");
  await expect(page.getByTestId("video-rejected")).toContainText("Poor video or audio quality");
  await expect(page.getByTestId("approve-video")).toHaveCount(0);

  await page.getByRole("link", { name: /content/ }).click();
  await expect(page.getByTestId(`review-video-${creatorName}`)).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: creatorName })).toContainText("Rejected");

  await logOut(page);
  await logInCreator(page, creatorEmail);
  await page.waitForURL("**/creator/jobs");
  await openCollab(page, "Sunday market");
  await expect(job.getByTestId("job-status")).toHaveText("Video rejected");
  await expect(job.getByTestId("video-rejection")).toContainText(
    "The stall is closed in the video.",
  );
  await job.getByTestId("video-file-input").setInputFiles({
    name: "market-v2.mp4",
    mimeType: "video/mp4",
    buffer: Buffer.from("the second take, with the stall open"),
  });
  await expect(job.getByTestId("video-review-status")).toHaveText("Waiting for review");
  await expect(job.getByTestId("submitted-video")).toContainText("Version 2");
  await expect(job.getByTestId("upload-video")).toHaveCount(0);
});

test("an invite to an email that already has an account goes to log in", async ({ page }) => {
  const creatorName = `Ivy ${Date.now()}`;
  await signUpCreator(page, { displayName: creatorName });
  await logOut(page);
  const partnerEmail = await signUpBrand(page, { businessName: "Corner Books" });
  await logOut(page);
  await signUpBrand(page);
  await createDraft(page);
  await page.getByTestId("grouped-campaign-switch").click();
  await fillBasics(page);
  await continueTo(page, "videoPreferences");
  await fillVideoPreferences(page);
  await continueTo(page, "creatorPreferences");
  await page.getByTestId(`creator-card-${creatorName}`).click();
  await continueTo(page, "inviteBrands");
  await page.getByTestId("invited-brand-0-name").fill("Corner Books");
  await page.getByTestId("invited-brand-0-email").fill(partnerEmail);
  await continueTo(page, "rewards");
  await page.getByTestId("fixed-reward-input").fill("60");
  await continueTo(page, "preview");
  await page.getByTestId("launch-campaign-trigger").click();
  await page.getByTestId("campaign-name-input").fill("Book fair");
  await page.getByTestId("confirm-launch-button").click();
  await page.waitForURL(/\/campaigns$/);

  await logOut(page);
  const invitationPath = invitationPathFor(partnerEmail);
  await page.goto(invitationPath);
  await page.waitForURL(/\/login\?invitation=/);
  await expect(page.getByTestId("login-subtitle")).toContainText(
    "Brew Lab invited you to “Book fair”.",
  );
  await expect(page.getByTestId("brand-auth").getByLabel("Email")).toHaveValue(partnerEmail);

  // Sign up with the same invite link is sent back to log in.
  await page.goto(`/sign-up${new URL(page.url()).search}`);
  await page.waitForURL(/\/login\?invitation=/);

  await page.getByTestId("brand-auth").getByLabel("Password").fill(PASSWORD);
  await page.getByTestId("brand-auth").getByTestId("login-submit-button").click();
  await page.waitForURL(`**${invitationPath}`);
  await expect(page.getByTestId("invitation-title")).toHaveText(
    "Brew Lab invited you to “Book fair”",
  );
  await page.getByTestId("accept-invitation").click();
  await page.waitForURL(/\/campaigns$/);
  await expect(page.getByRole("listitem").filter({ hasText: "Book fair" })).toBeVisible();
});
