import { NextResponse } from "next/server";
import { AuthService } from "@/lib/services/AuthService";
import { getToken } from "@/lib/auth";
import { handleError } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const token = getToken(req);
    if (token) await AuthService.logout(token);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
