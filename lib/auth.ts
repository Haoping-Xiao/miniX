import { AuthService } from "@/lib/services/AuthService";
import { Unauthorized } from "@/lib/errors";

/** 从 `Authorization: Bearer <token>` 解析 token。 */
export function getToken(req: Request): string | null {
  const header = req.headers.get("authorization") ?? "";
  const [scheme, token] = header.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return null;
  return token.trim();
}

/** 鉴权：校验 token 对应的 session 未过期，返回当前用户，否则抛 401。 */
export async function requireAuth(
  req: Request
): Promise<{ id: string; username: string }> {
  const token = getToken(req);
  if (!token) throw Unauthorized("missing bearer token");
  const user = await AuthService.verify(token);
  if (!user) throw Unauthorized("invalid or expired token");
  return user;
}
