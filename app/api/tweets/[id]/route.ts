import { NextResponse } from "next/server";
import { TweetService } from "@/lib/services/TweetService";
import { requireAuth } from "@/lib/auth";
import { handleError, readJson } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Ctx) {
  try {
    const me = await requireAuth(req);
    const { id } = await params;
    const { content } = await readJson<{ content?: string }>(req);
    const tweet = await TweetService.edit(id, me.id, content ?? "");
    return NextResponse.json(tweet);
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: Request, { params }: Ctx) {
  try {
    const me = await requireAuth(req);
    const { id } = await params;
    await TweetService.delete(id, me.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
