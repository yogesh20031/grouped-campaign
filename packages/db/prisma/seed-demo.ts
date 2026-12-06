import { createHash } from "node:crypto";

import {
  CampaignBrandRole,
  CampaignBrandStatus,
  CampaignStatus,
  prisma,
} from "../src/index";

// Run after `pnpm db:seed`. Adds Brew Lab's demo campaigns once; reruns leave existing data alone.
// Bella's invite opens at /invitation/demo-bella-invite.
const DEMO_INVITE_TOKEN = "demo-bella-invite";
const REWARD_CENTS = 15_000;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const findBusiness = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email }, include: { business: true } });
  if (!user?.business) throw new Error(`Run pnpm db:seed first: no brand for ${email}.`);
  return user.business;
};

const findCreatorId = async (email: string) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error(`Run pnpm db:seed first: no creator for ${email}.`);
  return user.id;
};

const brewLab = await findBusiness("brewlab@demo.test");
const bella = await findBusiness("bella@demo.test");
const page = await findBusiness("page@demo.test");
const bloom = await findBusiness("bloom@demo.test");
const [mirae, maya] = await Promise.all([findCreatorId("mirae@demo.test"), findCreatorId("maya@demo.test")]);

// Never touch campaigns made during a demo; `pnpm demo --reset` wipes the database for a fresh start.
if (await prisma.campaign.count({ where: { organizerBusinessId: brewLab.id } })) {
  process.stdout.write("Brew Lab already has campaigns, skipping the demo campaigns.\n");
  await prisma.$disconnect();
  process.exit(0);
}

const now = new Date();
const creators = { create: [mirae, maya].map((creatorUserId) => ({ creatorUserId, rewardCents: REWARD_CENTS })) };
const totalFeeCents = REWARD_CENTS * 2;
const shareCents = totalFeeCents / 4;

await prisma.campaign.create({
  data: {
    organizerBusinessId: brewLab.id,
    name: "Spring Coffee Run",
    description: "One video per creator, featuring a coffee, a pastry and a book from the street.",
    isGrouped: true,
    status: CampaignStatus.ACTIVE,
    publishedAt: now,
    fixedRewardCents: REWARD_CENTS,
    totalFeeCents,
    organizerShareCents: shareCents,
    niches: ["Food & Drink", "Lifestyle"],
    creators,
    brands: {
      create: [
        { businessId: brewLab.id, role: CampaignBrandRole.ORGANIZER, status: CampaignBrandStatus.ACCEPTED, shareCents, acceptedAt: now },
        { role: CampaignBrandRole.PARTNER, status: CampaignBrandStatus.INVITED, shareCents, invitedName: bella.name, invitedEmail: "bella@demo.test", invitations: { create: { email: "bella@demo.test", tokenHash: createHash("sha256").update(DEMO_INVITE_TOKEN).digest("hex"), expiresAt: new Date(now.getTime() + WEEK_MS) } } },
        { businessId: page.id, role: CampaignBrandRole.PARTNER, status: CampaignBrandStatus.ACCEPTED, shareCents, invitedName: page.name, invitedEmail: "page@demo.test", acceptedAt: now, brief: "Show a paperback next to the cup." },
        { role: CampaignBrandRole.PARTNER, status: CampaignBrandStatus.DECLINED, shareCents, invitedName: bloom.name, invitedEmail: "bloom@demo.test" },
      ],
    },
  },
});

await prisma.campaign.create({
  data: {
    organizerBusinessId: brewLab.id,
    name: "Morning Latte Reels",
    status: CampaignStatus.ACTIVE,
    publishedAt: now,
    fixedRewardCents: REWARD_CENTS,
    totalFeeCents: REWARD_CENTS,
    organizerShareCents: REWARD_CENTS,
    niches: ["Food & Drink"],
    creators: { create: [{ creatorUserId: mirae, rewardCents: REWARD_CENTS }] },
    brands: { create: [{ businessId: brewLab.id, role: CampaignBrandRole.ORGANIZER, status: CampaignBrandStatus.ACCEPTED, shareCents: REWARD_CENTS, acceptedAt: now }] },
  },
});

await prisma.campaign.create({
  data: {
    organizerBusinessId: brewLab.id,
    name: "Weekend Brunch Collab",
    isGrouped: true,
    lastSavedStep: "basics",
    niches: ["Food & Drink"],
    brands: { create: [{ businessId: brewLab.id, role: CampaignBrandRole.ORGANIZER, status: CampaignBrandStatus.ACCEPTED, acceptedAt: now }] },
  },
});

process.stdout.write("Seeded 3 demo campaigns for Brew Lab. Bella's invite: /invitation/demo-bella-invite\n");
await prisma.$disconnect();
