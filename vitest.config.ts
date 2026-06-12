import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    environment: "node",
    // 用独立的测试库，避免污染 dev.db
    env: { DATABASE_URL: "file:./test.db" },
    globalSetup: ["./tests/global-setup.ts"],
    setupFiles: ["./tests/setup.ts"],
    // service 测试共享同一个 SQLite 文件，串行执行更稳定
    fileParallelism: false,
  },
});
