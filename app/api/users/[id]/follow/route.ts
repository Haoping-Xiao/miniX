import { NextResponse } from "next/server";
import { UserService } from "@/lib/services/UserService";
import { requireAuth } from "@/lib/auth";
import { handleError } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Ctx) {
  try {
    const me = await requireAuth(req);
    const { id } = await params;
    await UserService.follow(me.id, id);
    return NextResponse.json({ ok: true, following: true });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const me = await requireAuth(req);
    const { id } = await params;
    await UserService.unfollow(me.id, id);
    return NextResponse.json({ ok: true, following: false });
  } catch (err) {
    return handleError(err);
  }
}
