import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@gc/db";

import {
  brandSignUp,
  call,
  createFilledDraft,
  createTestApp,
  creatorSignUp,
  signUp,
  validBasics,
  validPublish,
} from "./helpers";
import type { TestApp } from "./helpers";

let app: TestApp;
let organizer: string;
let maya: string;
let leo: string;

const BELLA = { name: "Bella's Bakery", email: "bella@bakery.test" };
const PAGE = { name: "Page & Co", email: "page@books.test" };

const shares = (campaign: { brands: { role: string; name: string; shareCents: number }[] }) =>
  Object.fromEntries(campaign.brands.map((brand) => [brand.name, brand.shareCents]));

beforeEach(async () => {
  app = await createTestApp();
  organizer = (await signUp(app, brandSignUp())).token;
  maya = (await signUp(app, creatorSignUp())).user.id;
  leo = (await signUp(app, creatorSignUp({ email: "leo@creator.test", displayName: "Leo" }))).user.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("draft", () => {
  it("starts as a normal UGC campaign with only the organizer", async () => {
    const { status, body } = await call(app, "POST", "/campaigns", organizer);
    expect(status).toBe(201);
    expect(body.campaign).toMatchObject({ status: "DRAFT", campaignType: "UGC" });
    expect(body.campaign.basics.isGrouped).toBe(false);
    expect(body.campaign.brands).toHaveLength(1);
    expect(body.campaign.brands[0]).toMatchObject({ role: "ORGANIZER", name: "Brew Lab" });
  });

  it("lists what is still missing, with merope's labels", async () => {
    const { body } = await call(app, "POST", "/campaigns", organizer);
    const labels = body.campaign.missingFields.map((field: { label: string }) => field.label);
    expect(labels).toEqual(
      expect.arrayContaining(["Campaign Goal", "Description", "End Date", "Video 1: Script", "Selected Creators"]),
    );
    expect(labels).not.toContain("Invited Brands");
  });

  it("keeps the product details and asks for them when they're missing", async () => {
    const { body: created } = await call(app, "POST", "/campaigns", organizer);
    const id = created.campaign.id;
    const physical = validBasics({ campaignPromotionType: "PHYSICAL_PRODUCT" });

    const empty = await call(app, "PATCH", `/campaigns/${id}/basics`, organizer, physical);
    const labels = empty.body.campaign.missingFields.map((field: { label: string }) => field.label);
    expect(labels).toEqual(expect.arrayContaining(["Physical Product Name", "Physical Product Promotion URL"]));

    const promotionDetails = { productUrl: "https://brewlab.test/oat-latte", productDescription: "Oat latte" };
    const saved = await call(app, "PATCH", `/campaigns/${id}/basics`, organizer, { ...physical, promotionDetails });
    expect(saved.body.campaign.basics.promotionDetails).toEqual(promotionDetails);
    expect(saved.body.campaign.missingFields.map((field: { label: string }) => field.label)).not.toContain(
      "Physical Product Name",
    );

    const badUrl = await call(app, "PATCH", `/campaigns/${id}/basics`, organizer, {
      ...physical,
      promotionDetails: { productUrl: "not a url", productDescription: "" },
    });
    expect(badUrl.status).toBe(400);
  });

  it("saves a partly filled step", async () => {
    const { body: created } = await call(app, "POST", "/campaigns", organizer);
    const { status, body } = await call(
      app,
      "PATCH",
      `/campaigns/${created.campaign.id}/basics`,
      organizer,
      validBasics({ campaignGoalType: null, description: "" }),
    );
    expect(status).toBe(200);
    expect(body.campaign.lastSavedStep).toBe("basics");
    expect(body.campaign.basics.brief).toBe("Show the oat latte and the window seat.");
  });
});

describe("normal campaign", () => {
  it("gives the whole fee to the one brand and publishes", async () => {
    const { id, campaign } = await createFilledDraft(app, organizer, { creatorIds: [maya] });
    expect(campaign.missingFields).toEqual([]);
    expect(campaign.rewards.totalFeeCents).toBe(30_000);
    expect(shares(campaign)).toEqual({ "Brew Lab": 30_000 });

    const { status, body } = await call(app, "POST", `/campaigns/${id}/publish`, organizer, validPublish());
    expect(status).toBe(200);
    expect(body.campaign).toMatchObject({ status: "ACTIVE", name: "A Saturday in my neighborhood" });
  });

  it("cannot invite brands while the grouped switch is off", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya] });
    const { status, body } = await call(app, "PATCH", `/campaigns/${id}/brands`, organizer, { brands: [BELLA] });
    expect(status).toBe(400);
    expect(body.error.message).toContain("grouped campaign");
  });
});

describe("grouped campaign", () => {
  it("splits the fee equally between the organizer and invited brands", async () => {
    const { campaign } = await createFilledDraft(app, organizer, {
      creatorIds: [maya],
      invitedBrands: [BELLA, PAGE],
    });
    expect(shares(campaign)).toEqual({ "Brew Lab": 10_000, "Bella's Bakery": 10_000, "Page & Co": 10_000 });
  });

  it("adds up every creator's reward and gives leftover cents to the organizer", async () => {
    const { campaign } = await createFilledDraft(app, organizer, {
      creatorIds: [maya, leo],
      invitedBrands: [BELLA, PAGE],
      rewards: { paymentType: "Custom", customRewardCents: { [maya]: 20_000, [leo]: 30_000 } },
    });
    expect(campaign.rewards.totalFeeCents).toBe(50_000);
    expect(shares(campaign)).toEqual({ "Brew Lab": 16_668, "Bella's Bakery": 16_666, "Page & Co": 16_666 });
  });

  it("lets the organizer set its own share", async () => {
    const { campaign } = await createFilledDraft(app, organizer, {
      creatorIds: [maya],
      invitedBrands: [BELLA],
      rewards: { splitMode: "CUSTOM", organizerShareCents: 10_000 },
    });
    expect(shares(campaign)).toEqual({ "Brew Lab": 10_000, "Bella's Bakery": 20_000 });
  });

  it("removes invited brands when the grouped switch is turned off", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya], invitedBrands: [BELLA, PAGE] });
    const { body } = await call(app, "PATCH", `/campaigns/${id}/basics`, organizer, validBasics({ isGrouped: false }));
    expect(shares(body.campaign)).toEqual({ "Brew Lab": 30_000 });
  });

  it("needs at least one invited brand to publish", async () => {
    const { id, campaign } = await createFilledDraft(app, organizer, { creatorIds: [maya], invitedBrands: [] });
    expect(campaign.missingFields).toEqual([{ step: "inviteBrands", label: "Invited Brands" }]);
    const { status } = await call(app, "POST", `/campaigns/${id}/publish`, organizer, validPublish());
    expect(status).toBe(400);
  });

  it("rejects more than three brands, repeated emails and the organizer's own email", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya], invitedBrands: [BELLA] });
    const invite = (brands: { name: string; email: string }[]) =>
      call(app, "PATCH", `/campaigns/${id}/brands`, organizer, { brands });

    const four = [BELLA, PAGE, { name: "Bloom", email: "bloom@x.test" }, { name: "Crumbs", email: "crumbs@x.test" }];
    expect((await invite(four)).status).toBe(400);
    expect((await invite([BELLA, { name: "Bella again", email: "BELLA@bakery.test" }])).status).toBe(400);
    expect((await invite([{ name: "Me", email: "sam@brewlab.test" }])).status).toBe(400);
  });
});

describe("publish", () => {
  it("is blocked while fields are missing", async () => {
    const { body: created } = await call(app, "POST", "/campaigns", organizer);
    const { status, body } = await call(app, "POST", `/campaigns/${created.campaign.id}/publish`, organizer, validPublish());
    expect(status).toBe(400);
    expect(Object.keys(body.error.fields)).toContain("Campaign Goal");
  });

  it("rejects a reward below the minimum", async () => {
    const { campaign } = await createFilledDraft(app, organizer, {
      creatorIds: [maya],
      rewards: { fixedRewardCents: 1_000 },
    });
    expect(campaign.missingFields.map((field: { step: string }) => field.step)).toEqual(["rewards"]);
  });

  it("rejects a start time in the past", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya] });
    const { status } = await call(
      app,
      "POST",
      `/campaigns/${id}/publish`,
      organizer,
      validPublish({ launchType: "scheduled", startDate: "2020-01-01T00:00:00.000Z" }),
    );
    expect(status).toBe(400);
  });

  it("locks the campaign against wizard edits afterwards", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya] });
    await call(app, "POST", `/campaigns/${id}/publish`, organizer, validPublish());
    const edit = await call(app, "PATCH", `/campaigns/${id}/basics`, organizer, validBasics());
    const again = await call(app, "POST", `/campaigns/${id}/publish`, organizer, validPublish());
    expect(edit.status).toBe(403);
    expect(again.status).toBe(403);
  });
});

describe("access", () => {
  it("hides a campaign from other brands", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya] });
    const other = (await signUp(app, brandSignUp({ email: "other@brand.test", businessName: "Other" }))).token;

    expect((await call(app, "GET", `/campaigns/${id}`, other)).status).toBe(404);
    expect((await call(app, "PATCH", `/campaigns/${id}/basics`, other, validBasics())).status).toBe(404);
    expect((await call(app, "POST", `/campaigns/${id}/publish`, other, validPublish())).status).toBe(404);
    expect((await call(app, "GET", "/campaigns", other)).body.campaigns).toEqual([]);
  });

  it("does not let creators create campaigns or browse the directory", async () => {
    const creator = (await signUp(app, creatorSignUp({ email: "aisha@creator.test" }))).token;
    expect((await call(app, "POST", "/campaigns", creator)).status).toBe(403);
    expect((await call(app, "GET", "/creators", creator)).status).toBe(403);
  });

  it("only accepts real creators as campaign creators", async () => {
    const { body: created } = await call(app, "POST", "/campaigns", organizer);
    const { status } = await call(app, "PATCH", `/campaigns/${created.campaign.id}/creator-preferences`, organizer, {
      creatorUserIds: ["00000000-0000-4000-8000-000000000000"],
    });
    expect(status).toBe(400);
  });
});

describe("lists", () => {
  it("shows the organizer its campaigns", async () => {
    await createFilledDraft(app, organizer, { creatorIds: [maya, leo], invitedBrands: [BELLA] });
    const { body } = await call(app, "GET", "/campaigns", organizer);
    expect(body.campaigns).toHaveLength(1);
    expect(body.campaigns[0]).toMatchObject({ role: "ORGANIZER", isGrouped: true, creatorCount: 2, brandCount: 2 });
  });

  it("lists creators in the directory and filters by niche", async () => {
    await signUp(app, creatorSignUp({ email: "aisha@creator.test", displayName: "Aisha", niches: ["Travel"] }));
    const all = await call(app, "GET", "/creators", organizer);
    const travel = await call(app, "GET", "/creators?niche=Travel", organizer);
    expect(all.body.creators).toHaveLength(3);
    expect(travel.body.creators.map((creator: { displayName: string }) => creator.displayName)).toEqual(["Aisha"]);
  });
});

describe("list and overview", () => {
  it("lists campaigns with what the cards show", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya, leo] });
    await call(app, "POST", `/campaigns/${id}/publish`, organizer, validPublish());

    const { body } = await call(app, "GET", "/campaigns", organizer);
    expect(body.campaigns[0]).toMatchObject({
      id,
      status: "ACTIVE",
      campaignType: "UGC",
      creatorCount: 2,
      videoCount: 0,
      creators: [
        { name: "Maya", avatarUrl: null },
        { name: "Leo", avatarUrl: null },
      ],
      endedAt: "2027-01-31T00:00:00.000Z",
    });
    expect(body.campaigns[0].startDate).not.toBeNull();
  });

  it("has no videos before creators upload", async () => {
    const { id } = await createFilledDraft(app, organizer, { creatorIds: [maya] });
    const { status, body } = await call(app, "GET", `/campaigns/${id}/videos`, organizer);
    expect(status).toBe(200);
    expect(body.videos).toEqual([]);
  });

  it("deletes a draft but not a published campaign", async () => {
    const draft = await createFilledDraft(app, organizer, { creatorIds: [maya] });
    const removed = await app.inject({
      method: "DELETE",
      url: `/v1/campaigns/${draft.id}`,
      headers: { authorization: `Bearer ${organizer}` },
    });
    expect(removed.statusCode).toBe(204);

    const published = await createFilledDraft(app, organizer, { creatorIds: [maya] });
    await call(app, "POST", `/campaigns/${published.id}/publish`, organizer, validPublish());
    const refused = await app.inject({
      method: "DELETE",
      url: `/v1/campaigns/${published.id}`,
      headers: { authorization: `Bearer ${organizer}` },
    });
    expect(refused.statusCode).toBe(403);
  });
});
