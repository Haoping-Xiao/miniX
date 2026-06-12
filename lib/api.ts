import { NextResponse } from "next/server";
import { AppError } from "@/lib/errors";

/** 统一把领域错误/异常转成 JSON + HTTP 状态码。 */
export function handleError(err: unknown): NextResponse {
  if (err instanceof AppError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error("[api] unexpected error:", err);
  return NextResponse.json({ error: "internal server error" }, { status: 500 });
}

export async function readJson<T = Record<string, unknown>>(
  req: Request
): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    return {} as T;
  }
}
