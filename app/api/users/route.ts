import { NextResponse } from "next/server";
import { UserService } from "@/lib/services/UserService";
import { handleError } from "@/lib/api";

// GET /api/users?q=<name> —— 按用户名模糊搜索，发现可关注的人。
export async function GET(req: Request) {
  try {
    const q = new URL(req.url).searchParams.get("q") ?? "";
    const users = await UserService.searchByUsername(q);
    return NextResponse.json(users);
  } catch (err) {
    return handleError(err);
  }
}
