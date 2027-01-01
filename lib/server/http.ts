import { randomUUID } from "node:crypto";
import { ApiError, badRequest } from "./errors";

export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "X-Request-Id": randomUUID(), ...headers },
  });
}

export function errorResponse(error: unknown): Response {
  if (error instanceof ApiError) {
    return json({ error: { code: error.code, message: error.message } }, error.status);
  }
  // Never leak internals (SQL, gateway payloads, secrets) to the client.
  console.error("unhandled api error", error);
  return json({ error: { code: "INTERNAL", message: "Something went wrong. Try again." } }, 500);
}

const MAX_BODY_BYTES = 16_384;

export async function readJson(request: Request): Promise<unknown> {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw badRequest("Request body is too large.");
  if (!text) return {};
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw badRequest("Request body must be valid JSON.");
  }
}

export function requireIdempotencyKey(request: Request): string {
  const key = request.headers.get("idempotency-key")?.trim() ?? "";
  if (!/^[A-Za-z0-9._:-]{8,128}$/.test(key)) {
    throw badRequest("Idempotency-Key header (8-128 chars) is required for money actions.");
  }
  return key;
}

export function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}
