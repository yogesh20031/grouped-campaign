import type { FastifyRequest } from "fastify";

import { prisma } from "@gc/db";
import type { SessionUser, UserRole } from "@gc/shared";

import { forbidden, unauthenticated } from "./errors";

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { sub: string; role: UserRole };
    user: { sub: string; role: UserRole };
  }
}

const userWithProfiles = { business: true, creatorProfile: true } as const;

type UserWithProfiles = NonNullable<Awaited<ReturnType<typeof findUser>>>;

const findUser = (id: string) => prisma.user.findUnique({ where: { id }, include: userWithProfiles });

export function toSessionUser(user: UserWithProfiles): SessionUser {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    business: user.business && {
      id: user.business.id,
      name: user.business.name,
      category: user.business.category,
      planType: user.business.planType,
    },
    creator: user.creatorProfile && {
      id: user.creatorProfile.id,
      displayName: user.creatorProfile.displayName,
      planType: user.creatorProfile.planType,
    },
  };
}

// Checks the request's JWT and loads the user fresh from the database, so a deleted account is
// logged out at once even while its token is still valid.
export async function requireUser(request: FastifyRequest): Promise<UserWithProfiles> {
  try {
    await request.jwtVerify();
  } catch {
    throw unauthenticated();
  }
  const user = await findUser(request.user.sub);
  if (!user) throw unauthenticated();
  return user;
}

export async function requireBusiness(request: FastifyRequest) {
  const user = await requireUser(request);
  if (!user.business) throw forbidden("Only brands can do this.");
  return { user, business: user.business };
}

export async function requireCreator(request: FastifyRequest) {
  const user = await requireUser(request);
  if (!user.creatorProfile) throw forbidden("Only creators can do this.");
  return { user, creator: user.creatorProfile };
}
