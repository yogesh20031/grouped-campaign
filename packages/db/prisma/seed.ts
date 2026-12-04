import { hash } from "@node-rs/argon2";

import { BusinessPlanType, CreatorPlanType, prisma, UserRole } from "../src/index";

const password = process.env.SEED_PASSWORD;
if (!password) throw new Error("Set SEED_PASSWORD before seeding (see .env.example).");

const BRANDS = [
  { email: "brewlab@demo.test", fullName: "Sam Brewer", name: "Brew Lab", category: "Coffee shop", planType: BusinessPlanType.STARTER },
  { email: "bella@demo.test", fullName: "Bella Rossi", name: "Bella's Bakery", category: "Bakery & brunch", planType: BusinessPlanType.FREE },
  { email: "page@demo.test", fullName: "Jo Page", name: "Page & Co", category: "Bookshop", planType: BusinessPlanType.FREE },
  { email: "bloom@demo.test", fullName: "Rosa Bloom", name: "Bloom Studio", category: "Florist", planType: BusinessPlanType.FREE },
];

const CREATORS = [
  { email: "maya@demo.test", fullName: "Maya Chen", displayName: "Maya", bio: "Morning routine & café videos", niches: ["Food & Drink", "Lifestyle"], platforms: ["Instagram", "TikTok"], location: "0.8 km away", followerRange: "Micro (10k–50k)", rating: 4.9, videoCount: 12 },
  { email: "leo@demo.test", fullName: "Leo Martins", displayName: "Leo", bio: "Food reviews, fast edits", niches: ["Food & Drink"], platforms: ["Instagram", "YouTube"], location: "2.1 km away", followerRange: "Micro (10k–50k)", rating: 4.7, videoCount: 8 },
  { email: "aisha@demo.test", fullName: "Aisha Khan", displayName: "Aisha", bio: "City guides & weekend plans", niches: ["Lifestyle", "Travel"], platforms: ["Instagram", "TikTok"], location: "1.5 km away", followerRange: "Nano (1k–10k)", rating: 4.8, videoCount: 15 },
];

const passwordHash = await hash(password);

for (const brand of BRANDS) {
  await prisma.user.upsert({
    where: { email: brand.email },
    update: {},
    create: {
      email: brand.email,
      fullName: brand.fullName,
      passwordHash,
      role: UserRole.BUSINESS,
      business: {
        create: {
          name: brand.name,
          category: brand.category,
          planType: brand.planType,
          planActivatedAt: brand.planType === BusinessPlanType.FREE ? null : new Date(),
        },
      },
    },
  });
}

for (const creator of CREATORS) {
  await prisma.user.upsert({
    where: { email: creator.email },
    update: {},
    create: {
      email: creator.email,
      fullName: creator.fullName,
      passwordHash,
      role: UserRole.CREATOR,
      creatorProfile: {
        create: {
          displayName: creator.displayName,
          bio: creator.bio,
          niches: creator.niches,
          platforms: creator.platforms,
          location: creator.location,
          followerRange: creator.followerRange,
          rating: creator.rating,
          videoCount: creator.videoCount,
          planType: CreatorPlanType.FREE,
        },
      },
      wallet: { create: {} },
    },
  });
}

process.stdout.write(`Seeded ${BRANDS.length} brands and ${CREATORS.length} creators.\n`);
await prisma.$disconnect();
