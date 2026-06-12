import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { BadRequest, Conflict, NotFound } from "@/lib/errors";

export type PublicUser = {
  id: string;
  username: string;
  createdAt: Date;
};

const publicSelect = {
  id: true,
  username: true,
  createdAt: true,
} as const;

export const UserService = {
  /** 注册：用户名唯一，密码 bcrypt 哈希存储。 */
  async register(username: string, password: string): Promise<PublicUser> {
    const name = username?.trim();
    if (!name) throw BadRequest("username is required");
    if (!password || password.length < 6)
      throw BadRequest("password must be at least 6 characters");

    const exists = await db.user.findUnique({ where: { username: name } });
    if (exists) throw Conflict("username already taken");

    const passwordHash = await bcrypt.hash(password, 10);
    return db.user.create({
      data: { username: name, passwordHash },
      select: publicSelect,
    });
  },

  async getById(id: string): Promise<PublicUser | null> {
    return db.user.findUnique({ where: { id }, select: publicSelect });
  },

  /** 按用户名模糊搜索，用于发现可关注的人。 */
  async searchByUsername(q: string, limit = 20): Promise<PublicUser[]> {
    const query = (q ?? "").trim();
    if (!query) return [];
    return db.user.findMany({
      where: { username: { contains: query } },
      orderBy: { username: "asc" },
      take: limit,
      select: publicSelect,
    });
  },

  async update(
    id: string,
    data: { username?: string; password?: string }
  ): Promise<PublicUser> {
    const patch: { username?: string; passwordHash?: string } = {};
    if (data.username !== undefined) {
      const name = data.username.trim();
      if (!name) throw BadRequest("username cannot be empty");
      const clash = await db.user.findUnique({ where: { username: name } });
      if (clash && clash.id !== id) throw Conflict("username already taken");
      patch.username = name;
    }
    if (data.password !== undefined) {
      if (data.password.length < 6)
        throw BadRequest("password must be at least 6 characters");
      patch.passwordHash = await bcrypt.hash(data.password, 10);
    }
    return db.user.update({ where: { id }, data: patch, select: publicSelect });
  },

  async delete(id: string): Promise<void> {
    await db.user.delete({ where: { id } });
  },

  /** 关注：单向、幂等，不能关注自己，目标必须存在。 */
  async follow(followerId: string, followeeId: string): Promise<void> {
    if (followerId === followeeId) throw BadRequest("cannot follow yourself");

    const followee = await db.user.findUnique({ where: { id: followeeId } });
    if (!followee) throw NotFound("user to follow does not exist");

    await db.follow.upsert({
      where: { followerId_followeeId: { followerId, followeeId } },
      create: { followerId, followeeId },
      update: {},
    });
  },

  /** 取关：幂等，对未关注的人取关不报错。 */
  async unfollow(followerId: string, followeeId: string): Promise<void> {
    await db.follow.deleteMany({ where: { followerId, followeeId } });
  },

  /** 我关注的人列表。 */
  async getFollowing(userId: string): Promise<PublicUser[]> {
    const rows = await db.follow.findMany({
      where: { followerId: userId },
      orderBy: { createdAt: "desc" },
      include: { followee: { select: publicSelect } },
    });
    return rows.map((r) => r.followee);
  },

  /** 判断 followerId 是否已关注 followeeId。 */
  async isFollowing(followerId: string, followeeId: string): Promise<boolean> {
    const row = await db.follow.findUnique({
      where: { followerId_followeeId: { followerId, followeeId } },
    });
    return !!row;
  },
};
