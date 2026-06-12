import { NextResponse } from "next/server";
import { UserService } from "@/lib/services/UserService";
import { requireAuth } from "@/lib/auth";
import { Forbidden, NotFound } from "@/lib/errors";
import { handleError, readJson } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const user = await UserService.getById(id);
    if (!user) throw NotFound("user not found");
    return NextResponse.json(user);
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const me = await requireAuth(req);
    const { id } = await params;
    if (me.id !== id) throw Forbidden("can only edit your own account");
    const body = await readJson<{ username?: string; password?: string }>(req);
    const updated = await UserService.update(id, body);
    return NextResponse.json(updated);
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const me = await requireAuth(req);
    const { id } = await params;
    if (me.id !== id) throw Forbidden("can only delete your own account");
    await UserService.delete(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
