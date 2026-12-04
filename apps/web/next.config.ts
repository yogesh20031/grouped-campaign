import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These workspace packages ship TypeScript source, so Next compiles them with the app.
  transpilePackages: ["@veel-inc/monoceros", "@gc/shared"],
};

export default nextConfig;
