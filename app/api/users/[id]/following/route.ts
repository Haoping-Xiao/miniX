import { NextResponse } from "next/server";
import { UserService } from "@/lib/services/UserService";
import { handleError } from "@/lib/api";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Ctx) {
  try {
    const { id } = await params;
    const following = await UserService.getFollowing(id);
    return NextResponse.json(following);
  } catch (err) {
    return handleError(err);
  }
}
