import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These workspace packages ship TypeScript source, so Next compiles them with the app.
  transpilePackages: ["@gc/ui", "@gc/shared"],
};

export default nextConfig;
