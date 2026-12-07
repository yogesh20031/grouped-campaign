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
let maya: { token: string; id: string };
let campaignId: string;

const jobsOf = async (token: string) => {
  const { status, body } = await call(app, "GET", "/creator/jobs", token);
  expect(status).toBe(200);
  return body.jobs;
};

beforeEach(async () => {
  app = await createTestApp();
  organizer = (await signUp(app, brandSignUp())).token;
  const creator = await signUp(app, creatorSignUp());
  maya = { token: creator.token, id: creator.user.id };
  const draft = await createFilledDraft(app, organizer, { creatorIds: [maya.id] });
  campaignId = draft.id;
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("creator jobs", () => {
  it("hides a campaign while it is still a draft", async () => {
    expect(await jobsOf(maya.token)).toEqual([]);
  });

  it("lists a launched campaign with its brands, reward and video script", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const jobs = await jobsOf(maya.token);
    expect(jobs).toHaveLength(1);
    expect(jobs[0]).toMatchObject({
      campaignId,
      campaignName: "A Saturday in my neighborhood",
      status: "NEW",
      brandNames: ["Brew Lab"],
      videoScripts: [{ brandName: "Brew Lab", script: "My perfect Saturday starts here." }],
    });
    expect(jobs[0].rewardCents).toBeGreaterThan(0);
  });

  it("opens one job with what the collab detail screen shows", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const [job] = await jobsOf(maya.token);

    const { status, body } = await call(app, "GET", `/creator/jobs/${job.id}`, maya.token);

    expect(status).toBe(200);
    expect(body.job).toMatchObject({
      id: job.id,
      promotionType: "IN_STORE_EXPERIENCE",
      videoRequirement: { campaignVideoType: "LIFESTYLE", videoOrientationType: "PORTRAIT" },
      usageRights: {
        contentOwnershipType: "JOINT_OWNERSHIP",
        businessUsageRightTypes: ["ORGANIC_POSTS"],
        usageDurationType: "ONE_YEAR",
      },
    });
  });

  it("won't open a job for a creator who wasn't picked", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const [job] = await jobsOf(maya.token);
    const leo = await signUp(app, creatorSignUp({ email: "leo@example.com" }));

    const { status } = await call(app, "GET", `/creator/jobs/${job.id}`, leo.token);

    expect(status).toBe(404);
  });

  it("shows nothing to a creator the brand didn't pick", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const other = await signUp(app, creatorSignUp({ email: "other@creator.test" }));
    expect(await jobsOf(other.token)).toEqual([]);
  });

  it("is only for creators", async () => {
    const { status } = await call(app, "GET", "/creator/jobs", organizer);
    expect(status).toBe(403);
  });

  it("lets the creator accept once", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const [job] = await jobsOf(maya.token);

    const accepted = await call(app, "POST", `/creator/jobs/${job.id}/accept`, maya.token);
    expect(accepted.status).toBe(200);
    expect(accepted.body.job.status).toBe("ACTIVE");
    const row = await prisma.campaignCreator.findUniqueOrThrow({ where: { id: job.id } });
    expect(row.acceptedAt).not.toBeNull();

    const again = await call(app, "POST", `/creator/jobs/${job.id}/decline`, maya.token);
    expect(again.status).toBe(409);
  });

  it("lets the creator decline", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const [job] = await jobsOf(maya.token);

    const declined = await call(app, "POST", `/creator/jobs/${job.id}/decline`, maya.token);
    expect(declined.body.job.status).toBe("DECLINED");
    const log = await prisma.activityLog.findFirst({
      where: { campaignId, type: "CREATOR_DECLINED" },
    });
    expect(log).not.toBeNull();
  });

  it("won't let another creator answer someone else's job", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const [job] = await jobsOf(maya.token);
    const other = await signUp(app, creatorSignUp({ email: "other@creator.test" }));

    const { status } = await call(app, "POST", `/creator/jobs/${job.id}/accept`, other.token);
    expect(status).toBe(404);
  });

  it("rejects an unknown answer", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const [job] = await jobsOf(maya.token);
    const { status } = await call(app, "POST", `/creator/jobs/${job.id}/maybe`, maya.token);
    expect(status).toBe(400);
  });
});

describe("grouped campaign jobs", () => {
  const BELLA = { name: "Bella's Bakery", email: "bella@bakery.test" };
  const FLORA = { name: "Flora Flowers", email: "flora@flowers.test" };

  const joinAs = async (brand: { name: string; email: string }) => {
    const invite = invitationTokenFor(brand.email);
    const token = (
      await signUp(
        app,
        brandSignUp({ email: brand.email, businessName: brand.name, invitationToken: invite }),
      )
    ).token;
    return { invite, token };
  };

  beforeEach(async () => {
    const draft = await createFilledDraft(app, organizer, {
      creatorIds: [maya.id],
      invitedBrands: [BELLA, FLORA],
    });
    campaignId = draft.id;
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
  });

  it("stays hidden from the creator until every invited brand has answered", async () => {
    expect(await jobsOf(maya.token)).toEqual([]);
    const jobId = (await prisma.campaignCreator.findFirstOrThrow({ where: { campaignId } })).id;
    expect((await call(app, "POST", `/creator/jobs/${jobId}/accept`, maya.token)).status).toBe(404);

    const bella = await joinAs(BELLA);
    await call(app, "POST", `/invitations/${bella.invite}/accept`, bella.token, { brief: "Buns." });
    expect(await jobsOf(maya.token)).toEqual([]);

    const flora = await joinAs(FLORA);
    await call(app, "POST", `/invitations/${flora.invite}/accept`, flora.token, {
      brief: "Peonies.",
    });
    const jobs = await jobsOf(maya.token);
    expect(jobs).toHaveLength(1);
    expect(jobs[0].brandNames).toEqual(["Brew Lab", BELLA.name, FLORA.name]);
  });

  it("shows the job once the rest have answered, even if one brand declined", async () => {
    const bella = await joinAs(BELLA);
    await call(app, "POST", `/invitations/${bella.invite}/accept`, bella.token, { brief: "Buns." });
    const flora = await joinAs(FLORA);
    await call(app, "POST", `/invitations/${flora.invite}/decline`, flora.token);

    const jobs = await jobsOf(maya.token);
    expect(jobs).toHaveLength(1);
    expect(jobs[0].brandNames).toEqual(["Brew Lab", BELLA.name]);
  });
});

describe("video uploads", () => {
  const VIDEO_BYTES = Buffer.from("not really a video, but bytes all the same");

  const acceptedJob = async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const [job] = await jobsOf(maya.token);
    await call(app, "POST", `/creator/jobs/${job.id}/accept`, maya.token);
    return job.id as string;
  };

  const startUpload = (jobId: string, overrides: Record<string, unknown> = {}) =>
    call(app, "POST", `/creator/jobs/${jobId}/videos`, maya.token, {
      fileName: "saturday.mp4",
      mimeType: "video/mp4",
      sizeBytes: VIDEO_BYTES.length,
      ...overrides,
    });

  const pathOf = (url: string) => {
    const parsed = new URL(url);
    return `${parsed.pathname}${parsed.search}`;
  };

  const putBytes = (uploadUrl: string, bytes = VIDEO_BYTES) =>
    app.inject({
      method: "PUT",
      url: pathOf(uploadUrl),
      headers: { "content-type": "video/mp4" },
      payload: bytes,
    });

  const uploadVideo = async (jobId: string) => {
    const started = await startUpload(jobId);
    expect(started.status).toBe(200);
    expect((await putBytes(started.body.uploadUrl)).statusCode).toBe(200);
    return call(
      app,
      "POST",
      `/creator/jobs/${jobId}/videos/${started.body.versionId}/complete`,
      maya.token,
    );
  };

  it("tells the creator uploads are on and lets them upload once accepted", async () => {
    const jobId = await acceptedJob();
    const list = await call(app, "GET", "/creator/jobs", maya.token);
    expect(list.body.uploadsEnabled).toBe(true);
    expect(list.body.jobs[0]).toMatchObject({ canUpload: true, video: null });

    const completed = await uploadVideo(jobId);
    expect(completed.status).toBe(200);
    expect(completed.body.job).toMatchObject({
      status: "IN_PROGRESS",
      canUpload: false,
      video: { version: 1, fileName: "saturday.mp4", reviewStatus: "PENDING", revisionNotes: [] },
    });
    const stored = await prisma.videoVersion.findFirstOrThrow();
    expect(stored).toMatchObject({ uploadStatus: "UPLOADED", sizeBytes: VIDEO_BYTES.length });
  });

  it("can't upload before accepting the job", async () => {
    await call(app, "POST", `/campaigns/${campaignId}/publish`, organizer, validPublish());
    const [job] = await jobsOf(maya.token);
    expect((await startUpload(job.id)).status).toBe(409);
  });

  it("checks the file type and size before handing out a link", async () => {
    const jobId = await acceptedJob();
    expect((await startUpload(jobId, { mimeType: "image/png" })).status).toBe(400);
    expect((await startUpload(jobId, { sizeBytes: 600 * 1024 * 1024 })).status).toBe(400);
  });

  it("won't finish an upload whose file never arrived", async () => {
    const jobId = await acceptedJob();
    const started = await startUpload(jobId);
    const completed = await call(
      app,
      "POST",
      `/creator/jobs/${jobId}/videos/${started.body.versionId}/complete`,
      maya.token,
    );
    expect(completed.status).toBe(409);
  });

  it("rejects an upload link that was tampered with", async () => {
    const jobId = await acceptedJob();
    const started = await startUpload(jobId);
    const forged = started.body.uploadUrl.replace(/signature=[^&]+/, "signature=forged");
    expect((await putBytes(forged)).statusCode).toBe(403);
  });

  it("waits for review, then allows a new version after a brand asks for changes", async () => {
    const jobId = await acceptedJob();
    await uploadVideo(jobId);
    expect((await startUpload(jobId)).status).toBe(409);

    await prisma.videoReview.updateMany({
      data: { action: "REVISION", message: "Show the latte art up close." },
    });
    const [job] = await jobsOf(maya.token);
    expect(job).toMatchObject({
      canUpload: true,
      video: {
        reviewStatus: "REVISION",
        revisionNotes: [{ brandName: "Brew Lab", message: "Show the latte art up close." }],
      },
    });

    const second = await uploadVideo(jobId);
    expect(second.body.job.video).toMatchObject({ version: 2, reviewStatus: "PENDING" });
  });

  it("shows the submitted video to the brand with a link that plays it", async () => {
    const jobId = await acceptedJob();
    await uploadVideo(jobId);

    const { body } = await call(app, "GET", `/campaigns/${campaignId}/videos`, organizer);
    expect(body.videos).toHaveLength(1);
    expect(body.videos[0]).toMatchObject({
      fileName: "saturday.mp4",
      version: 1,
      status: "PENDING",
    });
    const playback = await app.inject({ method: "GET", url: pathOf(body.videos[0].playbackUrl) });
    expect(playback.statusCode).toBe(200);
    expect(playback.headers["content-type"]).toBe("video/mp4");
    expect(playback.rawPayload.equals(VIDEO_BYTES)).toBe(true);
  });
});
