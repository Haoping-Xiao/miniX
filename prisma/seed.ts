import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

// 演示数据：4 个用户 + 若干推文 + 关注关系。
// 所有账号密码统一为 "password"。
async function main() {
  console.log("Seeding…");

  await db.follow.deleteMany();
  await db.session.deleteMany();
  await db.tweet.deleteMany();
  await db.user.deleteMany();

  const passwordHash = await bcrypt.hash("password", 10);
  const usernames = ["alice", "bob", "carol", "dave"];
  const users: Record<string, { id: string }> = {};
  for (const username of usernames) {
    users[username] = await db.user.create({
      data: { username, passwordHash },
    });
  }

  const tweets: Array<[string, string, string]> = [
    ["bob", "just shipped a new feature 🚀", "2026-01-01T09:00:00Z"],
    ["carol", "coffee + code = ❤️", "2026-01-01T10:30:00Z"],
    ["bob", "anyone else loving the App Router?", "2026-01-01T12:15:00Z"],
    ["dave", "gm everyone ☀️", "2026-01-02T08:00:00Z"],
    ["carol", "prototype is looking clean", "2026-01-02T14:00:00Z"],
    ["alice", "building miniX — a tiny X clone", "2026-01-02T15:00:00Z"],
  ];
  for (const [author, content, createdAt] of tweets) {
    await db.tweet.create({
      data: {
        authorId: users[author].id,
        content,
        createdAt: new Date(createdAt),
        updatedAt: new Date(createdAt),
      },
    });
  }

  // alice 关注 bob 和 carol（dave 不关注，用于演示 feed 过滤）。
  await db.follow.create({
    data: { followerId: users.alice.id, followeeId: users.bob.id },
  });
  await db.follow.create({
    data: { followerId: users.alice.id, followeeId: users.carol.id },
  });

  console.log("Seed done. Login with any username + password 'password'.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
