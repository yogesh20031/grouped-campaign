import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@gc/db";

import {
  brandSignUp,
  call,
  createFilledDraft,
  createTestApp,
  creatorSignUp,
  invitationTokenFor,
  signUp,
  validPublish,
} from "./helpers";
import type { TestApp } from "./helpers";

let app: TestApp;
let organizer: string;
let bella: string;
let maya: string;
let jobId: string;
let campaignId: string;

const BELLA = { name: "Bella's Bakery", email: "bella@bakery.test" };
const VIDEO_BYTES = Buffer.from("not really a video, but bytes all the same");

const pathOf = (url: string) => {
  const parsed = new URL(url);
  return `${parsed.pathname}${parsed.search}`;
};

async function uploadVersion() {
  const started = await call(app, "POST", `/creator/jobs/${jobId}/videos`, maya, {
    fileName: "saturday.mp4",
    mimeType: "video/mp4",
    sizeBytes: VIDEO_BYTES.length,
  });
  expect(started.status).toBe(200);
  await app.inject({
    method: "PUT",
    url: pathOf(started.body.uploadUrl),
    headers: { "content-type": "video/mp4" },
    payload: VIDEO_BYTES,
  });
  const done = await call(
    app,
    "POST",
    `/creator/jobs/${jobId}/videos/${started.body.versionId}/complete`,
    maya,
  );
  expect(done.status).toBe(200);
}

const videoId = async () => (await prisma.campaignVideo.findFirstOrThrow()).id;
const review = async (token: string) =>
  call(app, "GET", `/videos/${await videoId()}/review`, token);
const act = async (token: string, action: string, payload?: Record<string, unknown>) =>
  call(app, "POST", `/videos/${await videoId()}/${action}`, token, payload);
const creatorJob = async () => (await call(app, "GET", "/creator/jobs", maya)).body.jobs[0];

beforeEach(async () => {
  app = await createTestApp();
  organizer = (await signUp(app, brandSignUp())).token;
  const creator = await signUp(app, creatorSignUp());
  maya = creator.token;
  const draft = await createFilledDraft(app, organizer, {
    creatorIds: [creator.user.id],
    invitedBrands: [BELLA],
  });
  campaignId = draft.id;
  await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());

  const invite = invitationTokenFor(BELLA.email);
  bella = (
    await signUp(
      app,
      brandSignUp({
        email: BELLA.email,
        fullName: "Bella Rossi",
        businessName: BELLA.name,
        invitationToken: invite,
      }),
    )
  ).token;
  await call(app, "POST", `/invitations/${invite}/accept`, bella, { brief: "Show the buns." });

  jobId = (await creatorJob()).id;
  await call(app, "POST", `/creator/jobs/${jobId}/accept`, maya);
  await uploadVersion();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("brand video review", () => {
  it("shows each brand the video waiting for review with its share of the reward", async () => {
    const { status, body } = await review(bella);
    expect(status).toBe(200);
    expect(body.video).toMatchObject({
      fileName: "saturday.mp4",
      version: 1,
      status: "PENDING",
      amountCents: 15_000,
      canApprove: true,
      canPay: false,
      canRequestRevision: true,
      canReject: true,
      downloadUrl: null,
      brandReviews: [
        { brandName: "Brew Lab", isYou: false, status: "PENDING" },
        { brandName: BELLA.name, isYou: true, status: "PENDING" },
      ],
    });
  });

  it("is only for the campaign's brands", async () => {
    const outsider = (await signUp(app, brandSignUp({ email: "out@side.test" }))).token;
    expect((await review(outsider)).status).toBe(404);
    expect((await review(maya)).status).toBe(403);
  });

  it("approves, then pays, and pays the creator once every brand has paid", async () => {
    expect((await act(bella, "pay")).status).toBe(409);

    const approved = await act(bella, "approve");
    expect(approved.body.video).toMatchObject({
      status: "APPROVED",
      canPay: true,
      canReject: false,
    });
    expect((await act(bella, "approve")).status).toBe(409);

    const paid = await act(bella, "pay");
    expect(paid.body.video).toMatchObject({ status: "PAID", canPay: false, creatorPaid: false });
    expect(paid.body.video.downloadUrl).toContain("download=saturday.mp4");
    expect((await creatorJob()).video.reviewStatus).toBe("PENDING");

    await act(organizer, "approve");
    const done = await act(organizer, "pay");
    expect(done.body.video.creatorPaid).toBe(true);

    const payments = await prisma.payment.findMany();
    expect(payments.map((payment) => payment.amountCents)).toEqual([15_000, 15_000]);
    const wallet = await prisma.wallet.findFirstOrThrow();
    expect(wallet.balanceCents).toBe(27_750);
    expect(await creatorJob()).toMatchObject({
      status: "COMPLETED",
      video: { reviewStatus: "PAID", paidCents: 27_750 },
    });
  });

  it("downloads the file the brand paid for", async () => {
    await act(bella, "approve");
    const { body } = await act(bella, "pay");
    const file = await app.inject({ method: "GET", url: pathOf(body.video.downloadUrl) });
    expect(file.statusCode).toBe(200);
    expect(file.headers["content-disposition"]).toContain('filename="saturday.mp4"');
  });

  it("sends a revision request back to the creator and resets approvals on the new version", async () => {
    await act(organizer, "approve");
    await act(organizer, "pay");
    expect((await act(bella, "revision", { message: "  " })).status).toBe(400);

    const asked = await act(bella, "revision", { message: "Show the buns up close." });
    expect(asked.body.video).toMatchObject({ status: "REVISION", canApprove: false });
    expect((await review(organizer)).body.video.status).toBe("REVISION");
    expect(await creatorJob()).toMatchObject({
      canUpload: true,
      video: {
        reviewStatus: "REVISION",
        revisionNotes: [{ brandName: BELLA.name, message: "Show the buns up close." }],
      },
    });

    await uploadVersion();
    const organizerView = (await review(organizer)).body.video;
    expect(organizerView).toMatchObject({ version: 2, status: "PENDING", canApprove: true });
    expect(organizerView.revisionHistory).toMatchObject([
      { brandName: BELLA.name, message: "Show the buns up close.", answer: { version: 2 } },
    ]);

    // Brew Lab paid for version 1, so approving version 2 counts as paid without a second charge.
    expect((await act(organizer, "approve")).body.video.status).toBe("PAID");
    await act(bella, "approve");
    const done = await act(bella, "pay");
    expect(done.body.video.creatorPaid).toBe(true);
    expect(await prisma.payment.count()).toBe(2);
  });

  it("stops revision requests after three from the same brand", async () => {
    for (let round = 0; round < 3; round += 1) {
      expect((await act(bella, "revision", { message: `Change ${round}` })).status).toBe(200);
      await uploadVersion();
    }
    const view = (await review(bella)).body.video;
    expect(view).toMatchObject({ canRequestRevision: false, revisionLimitReached: true });
    expect((await act(bella, "revision", { message: "One more" })).status).toBe(409);
    expect((await review(organizer)).body.video.canRequestRevision).toBe(true);
  });

  it("rejects for every brand with reasons, and lets the creator upload a new version", async () => {
    expect((await act(bella, "reject", { reasons: [] })).status).toBe(400);
    expect((await act(bella, "reject", { reasons: ["OTHERS"] })).status).toBe(400);

    const rejected = await act(bella, "reject", {
      reasons: ["LOW_QUALITY", "OTHERS"],
      otherReason: "The shop is closed in the video.",
    });
    expect(rejected.body.video).toMatchObject({
      status: "REJECTED",
      canApprove: false,
      rejection: {
        brandName: BELLA.name,
        reasons: ["Poor video or audio quality", "Others"],
        message: "The shop is closed in the video.",
      },
    });
    expect((await review(organizer)).body.video.status).toBe("REJECTED");
    expect((await act(organizer, "approve")).status).toBe(409);
    expect(await creatorJob()).toMatchObject({
      status: "REJECTED",
      canUpload: true,
      video: { reviewStatus: "REJECTED", rejection: { brandName: BELLA.name } },
    });

    const list = await call(app, "GET", `/campaigns/${campaignId}/videos`, organizer);
    expect(list.body.videos[0].status).toBe("REJECTED");

    await uploadVersion();
    expect(await creatorJob()).toMatchObject({
      status: "IN_PROGRESS",
      canUpload: false,
      video: { version: 2, reviewStatus: "PENDING", rejection: null },
    });
    const again = (await review(organizer)).body.video;
    expect(again).toMatchObject({
      version: 2,
      status: "PENDING",
      canApprove: true,
      rejection: null,
    });
    expect(again.revisionHistory).toMatchObject([
      {
        kind: "REJECTION",
        brandName: BELLA.name,
        message: "Poor video or audio quality, Others. The shop is closed in the video.",
        reviewedVersion: 1,
        answer: { version: 2 },
      },
    ]);
    expect((await review(bella)).body.video.canRequestRevision).toBe(true);
  });

  it("can't reject once another brand has approved", async () => {
    await act(organizer, "approve");
    expect((await review(bella)).body.video.canReject).toBe(false);
    expect((await act(bella, "reject", { reasons: ["OFF_BRIEF"] })).status).toBe(409);
  });

  it("lets the organizer share after paying, and an invited brand only with a paid plan", async () => {
    const post = { posts: [{ platform: "INSTAGRAM", shareType: "REEL", caption: "Saturday!" }] };
    expect((await act(organizer, "share", post)).status).toBe(409);

    await act(organizer, "approve");
    const paid = await act(organizer, "pay");
    expect(paid.body.video).toMatchObject({ canShare: true, shareLocked: false, shares: [] });
    expect((await act(organizer, "share", { posts: [] })).status).toBe(400);
    const shared = await act(organizer, "share", post);
    expect(shared.body.video.shares).toMatchObject([{ platform: "INSTAGRAM", shareType: "REEL" }]);

    await act(bella, "approve");
    const bellaPaid = await act(bella, "pay");
    expect(bellaPaid.body.video).toMatchObject({ canShare: false, shareLocked: true, shares: [] });
    expect((await act(bella, "share", post)).status).toBe(403);

    expect((await call(app, "POST", "/business/plan", bella, { planType: "FREE" })).status).toBe(
      400,
    );
    expect((await call(app, "POST", "/business/plan", bella, { planType: "STARTER" })).status).toBe(
      200,
    );
    expect((await review(bella)).body.video).toMatchObject({ canShare: true, shareLocked: false });
    expect((await act(bella, "share", post)).status).toBe(200);
    expect(await prisma.sharePost.count()).toBe(2);
  });
});
