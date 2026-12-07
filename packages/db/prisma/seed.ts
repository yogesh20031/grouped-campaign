import { hash } from "@node-rs/argon2";

import { BusinessPlanType, CreatorPlanType, prisma, UserRole } from "../src/index";

const password = process.env.SEED_PASSWORD;
if (!password) throw new Error("Set SEED_PASSWORD before seeding (see .env.example).");

const BRANDS = [
  {
    email: "brewlab@demo.test",
    fullName: "Sam Brewer",
    name: "Brew Lab",
    category: "Coffee shop",
    location: "Main Street",
    planType: BusinessPlanType.PRO,
  },
  {
    email: "bella@demo.test",
    fullName: "Bella Rossi",
    name: "Bella's Bakery",
    category: "Bakery & brunch",
    location: "0.2 km away",
    planType: BusinessPlanType.FREE,
  },
  {
    email: "page@demo.test",
    fullName: "Jo Page",
    name: "Page & Co",
    category: "Bookshop",
    location: "0.4 km away",
    planType: BusinessPlanType.FREE,
  },
  {
    email: "bloom@demo.test",
    fullName: "Rosa Bloom",
    name: "Bloom Studio",
    category: "Florist",
    location: "0.6 km away",
    planType: BusinessPlanType.FREE,
  },
  {
    email: "juicebox@demo.test",
    fullName: "Kai Moana",
    name: "Juice Box",
    category: "Juice bar",
    location: "0.9 km away",
    planType: BusinessPlanType.FREE,
  },
  {
    email: "inkpaper@demo.test",
    fullName: "Nora Ink",
    name: "Ink & Paper",
    category: "Stationery",
    location: "1.1 km away",
    planType: BusinessPlanType.FREE,
  },
  {
    email: "flex@demo.test",
    fullName: "Dev Patel",
    name: "Studio Flex",
    category: "Gym & yoga",
    location: "1.4 km away",
    planType: BusinessPlanType.FREE,
  },
  // Same category as Brew Lab, so it never shows in Brew Lab's suggestions.
  {
    email: "beanthere@demo.test",
    fullName: "Lena Bean",
    name: "Bean There",
    category: "Coffee shop",
    location: "0.5 km away",
    planType: BusinessPlanType.FREE,
  },
];

const CREATORS = [
  {
    email: "mirae@demo.test",
    fullName: "Mirae Mi",
    displayName: "Mirae",
    bio: "Café hopping, bakes and cosy reads",
    niches: ["Food & Drink", "Lifestyle"],
    platforms: ["Instagram", "TikTok"],
    location: "1.2 km away",
    followerRange: "Micro (10k–50k)",
    rating: 4.9,
    videoCount: 20,
  },
  {
    email: "maya@demo.test",
    fullName: "Maya Chen",
    displayName: "Maya",
    bio: "Morning routine & café videos",
    niches: ["Food & Drink", "Lifestyle"],
    platforms: ["Instagram", "TikTok"],
    location: "0.8 km away",
    followerRange: "Micro (10k–50k)",
    rating: 4.9,
    videoCount: 12,
  },
  {
    email: "leo@demo.test",
    fullName: "Leo Martins",
    displayName: "Leo",
    bio: "Food reviews, fast edits",
    niches: ["Food & Drink"],
    platforms: ["Instagram", "YouTube"],
    location: "2.1 km away",
    followerRange: "Micro (10k–50k)",
    rating: 4.7,
    videoCount: 8,
  },
  {
    email: "aisha@demo.test",
    fullName: "Aisha Khan",
    displayName: "Aisha",
    bio: "City guides & weekend plans",
    niches: ["Lifestyle", "Travel"],
    platforms: ["Instagram", "TikTok"],
    location: "1.5 km away",
    followerRange: "Nano (1k–10k)",
    rating: 4.8,
    videoCount: 15,
  },
];

const passwordHash = await hash(password);

for (const brand of BRANDS) {
  await prisma.user.upsert({
    where: { email: brand.email },
    // The plan is reapplied on every seed so each demo starts from the seeded plans (Brew Lab on Pro),
    // even on a database seeded before. A plan bought during a demo is undone by the next seed.
    update: {
      business: {
        update: {
          location: brand.location,
          planType: brand.planType,
          planActivatedAt: brand.planType === BusinessPlanType.FREE ? null : new Date(),
        },
      },
    },
    create: {
      email: brand.email,
      fullName: brand.fullName,
      passwordHash,
      role: UserRole.BUSINESS,
      business: {
        create: {
          name: brand.name,
          category: brand.category,
          location: brand.location,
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
