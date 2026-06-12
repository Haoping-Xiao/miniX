import { PrismaClient } from "@prisma/client";
import { beforeEach, afterAll } from "vitest";

// 测试专用的 prisma 实例，仅用于在每个用例前清库
export const testDb = new PrismaClient();

beforeEach(async () => {
  // 注意删除顺序：先删依赖外键的子表，再删 User
  await testDb.follow.deleteMany();
  await testDb.session.deleteMany();
  await testDb.tweet.deleteMany();
  await testDb.user.deleteMany();
});

afterAll(async () => {
  await testDb.$disconnect();
});
