import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@gc/db";

import {
  brandSignUp,
  call,
  createFilledDraft,
  createTestApp,
  creatorSignUp,
  invitationTokenFor,
  sentEmails,
  signUp,
  validPublish,
} from "./helpers";
import type { TestApp } from "./helpers";

let app: TestApp;
let organizer: string;
let campaignId: string;

const BELLA = { name: "Bella's Bakery", email: "bella@bakery.test" };
const PAGE = { name: "Page & Co", email: "page@books.test" };

const bellaSignUp = (overrides: Record<string, unknown> = {}) =>
  brandSignUp({
    email: BELLA.email,
    fullName: "Bella Rossi",
    businessName: "Bella's Bakery",
    ...overrides,
  });

const preview = (token: string) => app.inject({ method: "GET", url: `/v1/invitations/${token}` });

beforeEach(async () => {
  app = await createTestApp();
  organizer = (await signUp(app, brandSignUp())).token;
  const maya = (await signUp(app, creatorSignUp())).user.id;
  const draft = await createFilledDraft(app, organizer, {
    creatorIds: [maya],
    invitedBrands: [BELLA, PAGE],
  });
  campaignId = draft.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("sending invites", () => {
  it("sends nothing while the campaign is a draft", () => {
    expect(sentEmails).toHaveLength(0);
  });

  it("emails every invited brand a link when the campaign is published", async () => {
    const { status } = await call(
      app,
      "POST",
      `/campaigns/${campaignId}/publish`,
      organizer,
      validPublish(),
    );
    expect(status).toBe(200);
    expect(sentEmails.map((email) => email.to).sort()).toEqual([PAGE.email, BELLA.email].sort());

    const bella = sentEmails.find((email) => email.to === BELLA.email);
    expect(bella?.subject).toBe("Brew Lab invited you to a shared video campaign on Veel");
    expect(bella?.text).toContain("http://localhost:3000/invitation/");
    expect(bella?.html).toContain("Bella&#39;s Bakery");
  });

  it("stores only a hash of the token", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const token = invitationTokenFor(BELLA.email);
    const stored = await prisma.brandInvitation.findMany();
    expect(stored).toHaveLength(2);
    expect(stored.some((invitation) => invitation.tokenHash === token)).toBe(false);
  });
});

describe("invite page", () => {
  beforeEach(async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
  });

  it("shows the campaign to someone who is not logged in", async () => {
    const response = await preview(invitationTokenFor(BELLA.email));
    expect(response.statusCode).toBe(200);
    expect(response.json().invitation).toMatchObject({
      status: "PENDING",
      email: BELLA.email,
      hasAccount: false,
      invitedName: BELLA.name,
      campaign: {
        name: "A Saturday in my neighborhood",
        organizerName: "Brew Lab",
        creatorCount: 1,
        totalFeeCents: 30_000,
        shareCents: 10_000,
        otherBrandNames: [PAGE.name],
        hostScripts: [{ brandName: "Brew Lab", script: "My perfect Saturday starts here." }],
      },
    });
  });

  it("shows the video scripts of brands that already joined", async () => {
    const bellaToken = invitationTokenFor(BELLA.email);
    const bella = await signUp(app, bellaSignUp({ invitationToken: bellaToken }));
    await call(app, "POST", `/invitations/${bellaToken}/accept`, bella.token, {
      brief: "Show the cinnamon buns by the window.",
    });

    const response = await preview(invitationTokenFor(PAGE.email));
    expect(response.json().invitation.campaign.hostScripts).toEqual([
      { brandName: "Brew Lab", script: "My perfect Saturday starts here." },
      { brandName: "Bella's Bakery", script: "Show the cinnamon buns by the window." },
    ]);
  });

  it("tells the link whether the invited email already has an account", async () => {
    const token = invitationTokenFor(BELLA.email);
    await signUp(app, bellaSignUp({ invitationToken: token }));
    expect((await preview(token)).json().invitation.hasAccount).toBe(true);
    expect((await preview(invitationTokenFor(PAGE.email))).json().invitation.hasAccount).toBe(
      false,
    );
  });

  it("rejects a made-up token", async () => {
    expect((await preview("not-a-real-token")).statusCode).toBe(400);
    expect((await preview("a".repeat(43))).statusCode).toBe(404);
  });

  it("shows an old invite as expired", async () => {
    await prisma.brandInvitation.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    const response = await preview(invitationTokenFor(BELLA.email));
    expect(response.json().invitation.status).toBe("EXPIRED");
  });
});

describe("answering an invite", () => {
  beforeEach(async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
  });

  it("signs the invited brand up on the Free plan and lets it accept once", async () => {
    const token = invitationTokenFor(BELLA.email);
    const bella = await signUp(app, bellaSignUp({ invitationToken: token }));
    expect(bella.user.business?.planType).toBe("FREE");

    const accepted = await call(app, "POST", `/invitations/${token}/accept`, bella.token, {
      brief: "Show the cinnamon buns by the window.",
    });
    expect(accepted).toEqual({ status: 200, body: { campaignId, status: "ACCEPTED" } });

    const brand = await prisma.campaignBrand.findFirstOrThrow({
      where: { invitedEmail: BELLA.email },
    });
    expect(brand).toMatchObject({
      status: "ACCEPTED",
      businessId: bella.user.business?.id,
      brief: "Show the cinnamon buns by the window.",
    });

    const again = await call(app, "POST", `/invitations/${token}/accept`, bella.token);
    expect(again.status).toBe(409);
  });

  it("only lets the invited email sign up through the link", async () => {
    const token = invitationTokenFor(BELLA.email);
    const response = await app.inject({
      method: "POST",
      url: "/v1/auth/sign-up",
      payload: bellaSignUp({ email: "someone@else.test", invitationToken: token }),
    });
    expect(response.statusCode).toBe(400);
    expect(response.json().error.fields.email).toContain(BELLA.email);
  });

  it("does not let another brand use a forwarded link", async () => {
    const token = invitationTokenFor(BELLA.email);
    const other = await signUp(
      app,
      brandSignUp({ email: "other@brand.test", businessName: "Other" }),
    );
    const { status, body } = await call(app, "POST", `/invitations/${token}/accept`, other.token);
    expect(status).toBe(403);
    expect(body.error.message).toContain(BELLA.email);
  });

  it("needs a login to accept", async () => {
    const token = invitationTokenFor(BELLA.email);
    const response = await app.inject({ method: "POST", url: `/v1/invitations/${token}/accept` });
    expect(response.statusCode).toBe(401);
  });

  it("refuses an expired invite", async () => {
    const token = invitationTokenFor(BELLA.email);
    const bella = await signUp(app, bellaSignUp());
    await prisma.brandInvitation.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });
    const { status } = await call(app, "POST", `/invitations/${token}/accept`, bella.token);
    expect(status).toBe(409);
  });

  it("moves a declined brand's share to the organizer", async () => {
    const token = invitationTokenFor(BELLA.email);
    const bella = await signUp(app, bellaSignUp());
    const declined = await call(app, "POST", `/invitations/${token}/decline`, bella.token);
    expect(declined.body.status).toBe("DECLINED");

    const brands = await prisma.campaignBrand.findMany({ where: { campaignId } });
    const share = (email: string | null) =>
      brands.find((brand) => brand.invitedEmail === email)?.shareCents;
    expect(brands.find((brand) => brand.invitedEmail === BELLA.email)?.status).toBe("DECLINED");
    expect(share(BELLA.email)).toBe(0);
    expect(share(PAGE.email)).toBe(15_000);
    expect(share(null)).toBe(15_000);
  });
});
