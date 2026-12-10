import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    globals: true,
    environment: "node",
    testTimeout: 30_000,
    fileParallelism: false,
  },
  resolve: {
    alias: {
      "@star-promoters/database": path.resolve(__dirname, "packages/database/src/index.ts"),
      "@star-promoters/validation": path.resolve(__dirname, "packages/validation/src/index.ts"),
      "@star-promoters/utils": path.resolve(__dirname, "packages/utils/src/index.ts"),
      "@star-promoters/types": path.resolve(__dirname, "packages/types/src/index.ts"),
    },
  },
});
