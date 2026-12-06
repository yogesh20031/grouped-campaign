import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@gc/db";

import type { TestApp } from "./helpers";
import {
  brandSignUp,
  call,
  createFilledDraft,
  createTestApp,
  creatorSignUp,
  signUp,
  validPublish,
} from "./helpers";

let app: TestApp;
let organizer: string;
let bella: string;
let page: string;
let campaignId: string;

beforeEach(async () => {
  app = await createTestApp();
  organizer = (await signUp(app, brandSignUp())).token;
  bella = (await signUp(app, brandSignUp({ email: "bella@bakery.test", businessName: "Bella's Bakery" }))).token;
  page = (await signUp(app, brandSignUp({ email: "page@books.test", businessName: "Page & Co" }))).token;
  const maya = (await signUp(app, creatorSignUp())).user.id;
  const { id } = await createFilledDraft(app, organizer, {
    creatorIds: [maya],
    invitedBrands: [{ name: "Bella's Bakery", email: "bella@bakery.test" }],
  });
  await call(app, "POST", `/campaigns/${id}/publish`, organizer, validPublish());
  campaignId = id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

const myInvitations = async (token: string) => (await call(app, "GET", "/me/invitations", token)).body.invitations;

describe("in-app invitations", () => {
  it("lists a brand's pending invites with its share", async () => {
    const invitations = await myInvitations(bella);

    expect(invitations).toHaveLength(1);
    expect(invitations[0].campaign).toMatchObject({ id: campaignId, organizerName: "Brew Lab", shareCents: 15_000 });
  });

  it("accepts an invite from the list, the same as from the emailed link", async () => {
    const [invitation] = await myInvitations(bella);

    const { status } = await call(app, "POST", `/me/invitations/${invitation.id}/accept`, bella, { brief: "" });

    expect(status).toBe(200);
    expect(await myInvitations(bella)).toEqual([]);
    const { body } = await call(app, "GET", `/campaigns/${campaignId}`, organizer);
    expect(body.campaign.brands).toContainEqual(
      expect.objectContaining({ name: "Bella's Bakery", status: "ACCEPTED" }),
    );
  });

  it("refuses another brand answering someone else's invite", async () => {
    const [invitation] = await myInvitations(bella);

    const { status } = await call(app, "POST", `/me/invitations/${invitation.id}/accept`, page, { brief: "" });

    expect(status).toBe(403);
  });
});
