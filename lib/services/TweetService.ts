import { db } from "@/lib/db";
import { BadRequest, Forbidden, NotFound } from "@/lib/errors";

const MAX_LEN = 280;

export const TweetService = {
  /** 发推：内容非空、不超过 280 字。 */
  async post(authorId: string, content: string) {
    const text = (content ?? "").trim();
    if (!text) throw BadRequest("tweet content cannot be empty");
    if (text.length > MAX_LEN)
      throw BadRequest(`tweet content exceeds ${MAX_LEN} characters`);
    return db.tweet.create({ data: { authorId, content: text } });
  },

  /** 编辑：仅作者本人可改。 */
  async edit(id: string, authorId: string, content: string) {
    const text = (content ?? "").trim();
    if (!text) throw BadRequest("tweet content cannot be empty");
    if (text.length > MAX_LEN)
      throw BadRequest(`tweet content exceeds ${MAX_LEN} characters`);

    const tweet = await db.tweet.findUnique({ where: { id } });
    if (!tweet) throw NotFound("tweet not found");
    if (tweet.authorId !== authorId) throw Forbidden("not your tweet");

    return db.tweet.update({ where: { id }, data: { content: text } });
  },

  /** 删除：仅作者本人可删。 */
  async delete(id: string, authorId: string): Promise<void> {
    const tweet = await db.tweet.findUnique({ where: { id } });
    if (!tweet) throw NotFound("tweet not found");
    if (tweet.authorId !== authorId) throw Forbidden("not your tweet");
    await db.tweet.delete({ where: { id } });
  },

  /** 某用户的全部推文，时间倒序。 */
  async getTweetsByUser(userId: string, limit?: number) {
    return db.tweet.findMany({
      where: { authorId: userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: { author: { select: { id: true, username: true } } },
    });
  },
};
