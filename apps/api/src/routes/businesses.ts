import type { FastifyInstance } from "fastify";

import { prisma } from "@gc/db";
import type { BrandSuggestion } from "@gc/shared";

import { requireBusiness } from "../lib/session";

// How many brands the "Invite Brands" step suggests at most.
const SUGGESTION_LIMIT = 12;

export async function businessRoutes(app: FastifyInstance) {
  // Other Veel brands to share a campaign with. One brand per category, so a coffee shop is never
  // offered another coffee shop. Emails are left out: a suggested brand is invited by id.
  app.get("/businesses/suggestions", async (request): Promise<{ brands: BrandSuggestion[] }> => {
    const { business } = await requireBusiness(request);
    const brands = await prisma.business.findMany({
      where: { id: { not: business.id }, category: { not: business.category } },
      select: { id: true, name: true, category: true, location: true },
      orderBy: { name: "asc" },
      take: SUGGESTION_LIMIT,
    });
    return { brands };
  });
}
