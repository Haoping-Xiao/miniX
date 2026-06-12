import { NextResponse } from "next/server";
import { TweetService } from "@/lib/services/TweetService";
import { UserService } from "@/lib/services/UserService";
import { NotFound } from "@/lib/errors";
import { handleError } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const user = await UserService.getById(id);
    if (!user) throw NotFound("user not found");
    const tweets = await TweetService.getTweetsByUser(id);
    return NextResponse.json(tweets);
  } catch (err) {
    return handleError(err);
  }
}
