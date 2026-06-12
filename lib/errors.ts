// 统一的领域错误，API 层据此映射到 HTTP 状态码。
export class AppError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const BadRequest = (msg = "Bad request") => new AppError(400, msg);
export const Unauthorized = (msg = "Unauthorized") => new AppError(401, msg);
export const Forbidden = (msg = "Forbidden") => new AppError(403, msg);
export const NotFound = (msg = "Not found") => new AppError(404, msg);
export const Conflict = (msg = "Conflict") => new AppError(409, msg);
