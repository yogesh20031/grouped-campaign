import type { FastifyInstance } from "fastify";

import { prisma } from "@gc/db";
import { buyPlanSchema } from "@gc/shared";

import { requireBusiness } from "../lib/session";

export async function planRoutes(app: FastifyInstance) {
  // Mock purchase: switches the plan on at once, with no billing (see the design doc's subscription gate).
  app.post("/business/plan", async (request) => {
    const { planType } = buyPlanSchema.parse(request.body ?? {});
    const { business } = await requireBusiness(request);
    await prisma.business.update({
      where: { id: business.id },
      data: { planType, planActivatedAt: new Date() },
    });
    return { planType };
  });
}
