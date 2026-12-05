import { defineConfig } from "vitest/config";

const TEST_DATABASE_URL = "postgresql://postgres:postgres@localhost:5434/grouped_campaign";

export default defineConfig({
  test: {
    globalSetup: ["./test/global-setup.ts"],
    fileParallelism: false,
    hookTimeout: 60_000,
    env: {
      NODE_ENV: "test",
      DATABASE_URL: TEST_DATABASE_URL,
      DIRECT_URL: TEST_DATABASE_URL,
      JWT_SECRET: "test-secret-test-secret-test-secret-123",
      WEB_ORIGIN: "http://localhost:3000",
      UPLOAD_DIR: ".uploads/test",
    },
  },
});
