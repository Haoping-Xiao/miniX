import { NextResponse } from "next/server";
import { UserService } from "@/lib/services/UserService";
import { handleError, readJson } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const { username, password } = await readJson<{
      username?: string;
      password?: string;
    }>(req);
    const user = await UserService.register(username ?? "", password ?? "");
    return NextResponse.json(user, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
