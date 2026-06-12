import { NextResponse } from "next/server";
import { TweetService } from "@/lib/services/TweetService";
import { requireAuth } from "@/lib/auth";
import { handleError, readJson } from "@/lib/api";

export async function POST(req: Request) {
  try {
    const me = await requireAuth(req);
    const { content } = await readJson<{ content?: string }>(req);
    const tweet = await TweetService.post(me.id, content ?? "");
    return NextResponse.json(tweet, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
