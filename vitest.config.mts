import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
const de = (r: string): string => fileURLToPath(new URL(r, import.meta.url));
export default defineConfig({
  resolve: { alias: { "@motor": de("./src/motor"), "@": de("./src") } },
  test: { include: ["src/**/*.test.ts"] },
});
