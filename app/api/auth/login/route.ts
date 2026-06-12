import { NextResponse } from "next/server";
import { AuthService } from "@/lib/services/AuthService";
import { handleError, readJson } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const { username, password } = await readJson<{
      username?: string;
      password?: string;
    }>(req);
    const result = await AuthService.login(username ?? "", password ?? "");
    return NextResponse.json(result);
  } catch (err) {
    return handleError(err);
  }
}
