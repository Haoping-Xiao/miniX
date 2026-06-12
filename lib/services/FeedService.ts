import { db } from "@/lib/db";

export const FeedService = {
  /**
   * 时间线：取我关注对象的推文，按 createdAt 倒序聚合。
   * - 不含自己、不含未关注者
   * - 支持 limit，返回最近 N 条
   */
  async getFeed(userId: string, limit?: number) {
    const following = await db.follow.findMany({
      where: { followerId: userId },
      select: { followeeId: true },
    });
    const ids = following.map((f) => f.followeeId);
    if (ids.length === 0) return [];

    return db.tweet.findMany({
      where: { authorId: { in: ids } },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { author: { select: { id: true, username: true } } },
    });
  },
};
