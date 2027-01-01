import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { Queryable } from "./db";
import { getPool } from "./db";
import { unauthorized, forbidden } from "./errors";

export const SESSION_COOKIE = "learnix_session";

export interface SessionUser {
  id: string;
  role: "student" | "teacher" | "admin";
  name: string;
  phone: string;
}

function secret(): string {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 32) {
    throw new Error("AUTH_SECRET must be set to a long random value.");
  }
  return value;
}

export function hashOtp(phone: string, code: string): string {
  return createHmac("sha256", secret()).update(`${phone}:${code}`).digest("hex");
}

export function generateOtp(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function otpMatches(phone: string, code: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashOtp(phone, code), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export function newSessionToken(): { token: string; tokenHash: string } {
  const token = randomBytes(32).toString("base64url");
  return { token, tokenHash: createHash("sha256").update(token).digest("hex") };
}

export function sessionCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${30 * 24 * 3600}${secure}`;
}

function cookieValue(request: Request, name: string): string | null {
  const header = request.headers.get("cookie") ?? "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

/** Resolve the signed-in user from the session cookie. Null when signed out. */
export async function getSessionUser(
  request: Request,
  db?: Queryable
): Promise<SessionUser | null> {
  const token = cookieValue(request, SESSION_COOKIE);
  if (!token) return null;
  db ??= getPool() as unknown as Queryable;
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const result = await db.query<SessionUser>(
    `SELECT u.id, u.role, u.name, u.phone
       FROM auth_sessions s
       JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = $1
        AND s.revoked_at IS NULL
        AND s.expires_at > now()
        AND u.is_active`,
    [tokenHash]
  );
  return result.rows[0] ?? null;
}

export async function requireUser(
  request: Request,
  roles?: SessionUser["role"][]
): Promise<SessionUser> {
  const user = await getSessionUser(request);
  if (!user) throw unauthorized();
  if (roles && !roles.includes(user.role)) throw forbidden();
  return user;
}
