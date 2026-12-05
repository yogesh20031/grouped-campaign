import { afterAll, beforeEach, describe, expect, it } from "vitest";

import { prisma } from "@gc/db";

import {
  brandSignUp,
  call,
  createFilledDraft,
  createTestApp,
  creatorSignUp,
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
