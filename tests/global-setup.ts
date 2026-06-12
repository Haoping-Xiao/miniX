import { execSync } from "node:child_process";

// 在跑测试前，把 schema 同步到独立的 test.db
export default function globalSetup() {
  execSync("prisma db push --force-reset --skip-generate", {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
  });
}
