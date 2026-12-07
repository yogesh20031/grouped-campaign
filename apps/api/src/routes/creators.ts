import type { FastifyInstance } from "fastify";
import { z } from "zod";

import { prisma } from "@gc/db";
import type { CreatorDirectoryItem } from "@gc/shared";

import { requireBusiness } from "../lib/session";

const directoryQuery = z.object({
  search: z.string().trim().max(80).optional(),
  niche: z.string().trim().max(60).optional(),
  platform: z.string().trim().max(60).optional(),
});

export async function creatorRoutes(app: FastifyInstance) {
  // The creator directory brands browse. Every filter is optional; results are best rated first,
  // capped at 60. Only brands can call it.
  app.get("/creators", async (request): Promise<{ creators: CreatorDirectoryItem[] }> => {
    await requireBusiness(request);
    const { search, niche, platform } = directoryQuery.parse(request.query);

    const profiles = await prisma.creatorProfile.findMany({
      where: {
        ...(search ? { displayName: { contains: search, mode: "insensitive" } } : {}),
        ...(niche ? { niches: { has: niche } } : {}),
        ...(platform ? { platforms: { has: platform } } : {}),
      },
      orderBy: [{ rating: "desc" }, { displayName: "asc" }],
      take: 60,
    });

    return {
      creators: profiles.map((profile) => ({
        creatorUserId: profile.userId,
        displayName: profile.displayName,
        bio: profile.bio,
        location: profile.location,
        followerRange: profile.followerRange,
        niches: profile.niches,
        platforms: profile.platforms,
        rating: profile.rating,
        videoCount: profile.videoCount,
        avatarUrl: profile.avatarUrl,
        planType: profile.planType,
      })),
    };
  });
}
