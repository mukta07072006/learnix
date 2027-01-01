export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export const notConfigured = (what: string) =>
  new ApiError(503, "SERVICE_NOT_CONFIGURED", `${what} is not configured yet. No action was taken.`);

export const unauthorized = () => new ApiError(401, "UNAUTHORIZED", "Sign in required.");
export const forbidden = () => new ApiError(403, "FORBIDDEN", "You do not have access to this.");
export const conflict = (code: string, message: string) => new ApiError(409, code, message);
export const badRequest = (message: string) => new ApiError(400, "BAD_REQUEST", message);
