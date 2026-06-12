import { testDb } from "./setup";

// 直接用 prisma 造数据，绕开 auth/bcrypt，让 fixture 简单且可控。
// 关键：tweet 的 createdAt 可显式指定，便于断言时间倒序。

export async function makeUser(username: string) {
  return testDb.user.create({
    data: { username, passwordHash: "x" },
  });
}

export async function makeUsers(...names: string[]) {
  const users: Record<string, Awaited<ReturnType<typeof makeUser>>> = {};
  for (const n of names) users[n] = await makeUser(n);
  return users;
}

/** 用显式时间创建推文，方便断言 Feed 的倒序聚合 */
export async function makeTweet(
  authorId: string,
  content: string,
  createdAt: Date
) {
  return testDb.tweet.create({
    data: { authorId, content, createdAt, updatedAt: createdAt },
  });
}

export const at = (iso: string) => new Date(iso);
