import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { Unauthorized } from "@/lib/errors";

// Session TTL：7 天。
const TTL_MS = 7 * 24 * 60 * 60 * 1000;

export type SessionResult = {
  token: string;
  expiresAt: Date;
  user: { id: string; username: string };
};

export const AuthService = {
  /** 登录：校验用户名/密码，签发存库的随机 token。 */
  async login(username: string, password: string): Promise<SessionResult> {
    const name = (username ?? "").trim();
    const user = await db.user.findUnique({ where: { username: name } });
    if (!user) throw Unauthorized("invalid username or password");

    const ok = await bcrypt.compare(password ?? "", user.passwordHash);
    if (!ok) throw Unauthorized("invalid username or password");

    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(Date.now() + TTL_MS);
    await db.session.create({ data: { token, userId: user.id, expiresAt } });

    return {
      token,
      expiresAt,
      user: { id: user.id, username: user.username },
    };
  },

  /** 登出：删除 session，使 token 立即失效。 */
  async logout(token: string): Promise<void> {
    await db.session.deleteMany({ where: { token } });
  },

  /** 校验 token：未过期返回用户，否则清理并返回 null。 */
  async verify(
    token: string
  ): Promise<{ id: string; username: string } | null> {
    if (!token) return null;
    const session = await db.session.findUnique({
      where: { token },
      include: { user: { select: { id: true, username: true } } },
    });
    if (!session) return null;
    if (session.expiresAt.getTime() < Date.now()) {
      await db.session.deleteMany({ where: { token } });
      return null;
    }
    return session.user;
  },
};
