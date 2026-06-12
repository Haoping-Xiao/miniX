import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { handleError } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const user = await requireAuth(req);
    return NextResponse.json(user);
  } catch (err) {
    return handleError(err);
  }
}
