// `pnpm demo` sets DEMO_MODE. It turns on shortcuts so one person can play every role: Mirae's login
// filled in on the creator phone, a brand switcher, and "Simulate" buttons. Never set it in production.
export const isDemoMode = process.env.DEMO_MODE === "true" && Boolean(process.env.SEED_PASSWORD);

export const DEMO_PASSWORD = isDemoMode ? (process.env.SEED_PASSWORD ?? "") : "";

export const DEMO_CREATOR_LOGIN = isDemoMode
  ? { email: "mirae@demo.test", password: DEMO_PASSWORD }
  : undefined;

// The seeded brands the switcher and Simulate buttons can act as.
export const DEMO_BRANDS = [
  { email: "brewlab@demo.test", name: "Brew Lab" },
  { email: "bella@demo.test", name: "Bella's Bakery" },
  { email: "page@demo.test", name: "Page & Co" },
  { email: "bloom@demo.test", name: "Bloom Studio" },
  { email: "juicebox@demo.test", name: "Juice Box" },
  { email: "inkpaper@demo.test", name: "Ink & Paper" },
  { email: "flex@demo.test", name: "Studio Flex" },
];

// The seeded creators the creator app's switcher can act as.
export const DEMO_CREATORS = [
  { email: "mirae@demo.test", name: "Mirae" },
  { email: "maya@demo.test", name: "Maya" },
  { email: "leo@demo.test", name: "Leo" },
  { email: "aisha@demo.test", name: "Aisha" },
];

export const demoBrandNamed = (name: string) => DEMO_BRANDS.find((brand) => brand.name === name);
