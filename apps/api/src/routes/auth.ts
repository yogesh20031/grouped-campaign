import { hash, verify } from "@node-rs/argon2";
import type { FastifyInstance } from "fastify";

import { BusinessPlanType, prisma, UserRole } from "@gc/db";
import { loginSchema, signUpSchema } from "@gc/shared";
import type { AuthResponse, SessionUser } from "@gc/shared";

import { AppError, conflict } from "../lib/errors";
import { requireUser, toSessionUser } from "../lib/session";

const TOKEN_TTL = "7d";

export async function authRoutes(app: FastifyInstance) {
  const respond = (user: Parameters<typeof toSessionUser>[0]): AuthResponse => ({
    token: app.jwt.sign({ sub: user.id, role: user.role }, { expiresIn: TOKEN_TTL }),
    user: toSessionUser(user),
  });

  app.post("/auth/sign-up", async (request, reply) => {
    const input = signUpSchema.parse(request.body);

    const existing = await prisma.user.findUnique({ where: { email: input.email } });
    if (existing) {
      throw conflict("An account with this email already exists.", {
        email: "An account with this email already exists.",
      });
    }

    const passwordHash = await hash(input.password);
    const base = { email: input.email, fullName: input.fullName, passwordHash };

    const user =
      input.role === UserRole.BUSINESS
        ? await prisma.user.create({
            data: {
              ...base,
              role: UserRole.BUSINESS,
              business: {
                create: {
                  name: input.businessName,
                  category: input.category,
                  // A brand that signs up on its own is an organizer and gets the demo Starter plan.
                  // A brand that arrives through an invite link stays on Free (see SYSTEM_DESIGN.md §12).
                  planType: input.invitationToken ? BusinessPlanType.FREE : BusinessPlanType.STARTER,
                  planActivatedAt: input.invitationToken ? null : new Date(),
                },
              },
            },
            include: { business: true, creatorProfile: true },
          })
        : await prisma.user.create({
            data: {
              ...base,
              role: UserRole.CREATOR,
              creatorProfile: {
                create: {
                  displayName: input.displayName,
                  location: input.location,
                  niches: input.niches,
                  platforms: input.platforms,
                },
              },
              wallet: { create: {} },
            },
            include: { business: true, creatorProfile: true },
          });

    return reply.code(201).send(respond(user));
  });

  app.post("/auth/login", async (request) => {
    const input = loginSchema.parse(request.body);
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: { business: true, creatorProfile: true },
    });
    // Same message for a wrong email and a wrong password, so the form doesn't reveal which emails exist.
    const valid = user ? await verify(user.passwordHash, input.password) : false;
    if (!user || !valid) throw new AppError(401, "UNAUTHENTICATED", "Wrong email or password.");
    return respond(user);
  });

  app.get("/me", async (request): Promise<{ user: SessionUser }> => {
    const user = await requireUser(request);
    return { user: toSessionUser(user) };
  });
}
