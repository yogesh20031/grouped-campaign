"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  authResponseSchema,
  BusinessPlanType,
  brandInvitationsResponseSchema,
  videoReviewResponseSchema,
} from "@gc/shared";

import { apiFetch } from "./api";
import { DEMO_BRANDS, DEMO_CREATORS, DEMO_PASSWORD, demoBrandNamed, isDemoMode } from "./demo";
import { requireBrand } from "./session";
import { setSession } from "./session-cookie";
import { surfacePath } from "./surface";

// Demo-only shortcuts. Each one logs in as a seeded @demo.test brand and runs the same API calls that
// brand would make by hand, so shares, statuses and payouts stay real. All of them refuse to run
// unless `pnpm demo` set DEMO_MODE.

type DemoResult = { ok: true } | { ok: false; message: string };

const DEMO_OFF: DemoResult = { ok: false, message: "Demo shortcuts are off." };

async function demoLogin(email: string) {
  const result = await apiFetch("/auth/login", {
    method: "POST",
    body: { email, password: DEMO_PASSWORD },
    schema: authResponseSchema,
    token: "",
  });
  if (!result.ok) throw new Error(`Demo login failed for ${email}: ${result.message}`);
  return result.data;
}

const demoToken = async (email: string) => (await demoLogin(email)).token;

// Each seeded brand's current plan, keyed by email. Read live because a brand can buy a plan mid-demo.
export async function fetchDemoBrandPlansAction(): Promise<Record<string, string>> {
  if (!isDemoMode) return {};
  await requireBrand();
  const plans = await Promise.all(
    DEMO_BRANDS.map(async (brand) => {
      const { user } = await demoLogin(brand.email);
      return [brand.email, user.business?.planType ?? BusinessPlanType.FREE] as const;
    }),
  );
  return Object.fromEntries(plans);
}

export async function switchBrandAction(email: string) {
  if (!isDemoMode || !DEMO_BRANDS.some((brand) => brand.email === email)) return DEMO_OFF;
  await setSession(await demoToken(email));
  redirect("/campaigns");
}

// Inside the /phone surface this swaps the phone's own session, so the brand screens beside it stay logged in.
export async function switchCreatorAction(email: string) {
  if (!isDemoMode || !DEMO_CREATORS.some((creator) => creator.email === email)) return DEMO_OFF;
  await setSession(await demoToken(email));
  redirect(await surfacePath("/creator/jobs"));
}

const responseSchema = z.enum(["accept", "decline"]);

export async function simulateBrandResponseAction(
  campaignId: string,
  brandName: string,
  response: string,
): Promise<DemoResult> {
  const brand = demoBrandNamed(brandName);
  const answer = responseSchema.safeParse(response);
  if (!isDemoMode || !brand || !answer.success) return DEMO_OFF;
  await requireBrand();

  const token = await demoToken(brand.email);
  const invitations = await apiFetch("/me/invitations", {
    schema: brandInvitationsResponseSchema,
    token,
  });
  if (!invitations.ok) return { ok: false, message: invitations.message };
  const invitation = invitations.data.invitations.find(
    (pending) => pending.campaign.id === campaignId,
  );
  if (!invitation)
    return { ok: false, message: `${brand.name} has no open invite for this campaign.` };

  const result = await apiFetch(`/me/invitations/${invitation.id}/${answer.data}`, {
    method: "POST",
    body: answer.data === "accept" ? { brief: "" } : undefined,
    schema: z.unknown(),
    token,
  });
  if (!result.ok) return { ok: false, message: result.message };
  revalidatePath("/campaigns", "layout");
  return { ok: true };
}

// Every other brand in the campaign approves and pays for this video, as if each did it themselves.
export async function simulateOtherBrandsPayAction(videoId: string): Promise<DemoResult> {
  if (!isDemoMode || !z.uuid().safeParse(videoId).success) return DEMO_OFF;
  await requireBrand();

  const review = await apiFetch(`/videos/${videoId}/review`, { schema: videoReviewResponseSchema });
  if (!review.ok) return { ok: false, message: review.message };

  for (const other of review.data.video.brandReviews.filter((brandReview) => !brandReview.isYou)) {
    const brand = demoBrandNamed(other.brandName);
    if (!brand || other.status === "PAID") continue;
    const token = await demoToken(brand.email);
    const steps = other.status === "APPROVED" ? ["pay"] : ["approve", "pay"];
    for (const step of steps) {
      const result = await apiFetch(`/videos/${videoId}/${step}`, {
        method: "POST",
        schema: z.unknown(),
        token,
      });
      if (!result.ok) return { ok: false, message: `${brand.name}: ${result.message}` };
    }
  }
  revalidatePath("/campaigns", "layout");
  return { ok: true };
}
