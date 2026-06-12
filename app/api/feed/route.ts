import { NextResponse } from "next/server";
import { FeedService } from "@/lib/services/FeedService";
import { requireAuth } from "@/lib/auth";
import { handleError } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const me = await requireAuth(req);
    const limitParam = new URL(req.url).searchParams.get("limit");
    const limit = limitParam ? Math.max(1, Number(limitParam)) : 50;
    const feed = await FeedService.getFeed(me.id, limit);
    return NextResponse.json(feed);
  } catch (err) {
    return handleError(err);
  }
}
