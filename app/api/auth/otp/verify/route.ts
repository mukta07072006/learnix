import { newSessionToken, otpMatches, sessionCookie } from "@/lib/server/auth";
import { withTransaction } from "@/lib/server/db";
import { ApiError, badRequest } from "@/lib/server/errors";
import { clientIp, errorResponse, json, readJson } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { otpVerifySchema } from "@/lib/server/validation";

export const dynamic = "force-dynamic";

/** Verify an OTP (single use, max 5 attempts) and start a server session. */
export async function POST(request: Request) {
  try {
    const parsed = otpVerifySchema.safeParse(await readJson(request));
    if (!parsed.success) throw badRequest(parsed.error.issues[0]?.message ?? "Invalid code.");
    const { phone, code, name } = parsed.data;
    rateLimit(`otp-verify:${phone}`, 10, 10 * 60_000);
    rateLimit(`otp-verify-ip:${clientIp(request)}`, 30, 10 * 60_000);

    const session = await withTransaction(async (tx) => {
      const challenge = await tx.query<{ id: string; code_hash: string; attempts: number }>(
        `SELECT id, code_hash, attempts FROM otp_challenges
          WHERE phone = $1 AND consumed_at IS NULL AND expires_at > now()
          ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
        [phone]
      );
      const row = challenge.rows[0];
      if (!row) throw new ApiError(401, "OTP_EXPIRED", "Code expired. Request a new one.");
      if (row.attempts >= 5) {
        throw new ApiError(429, "OTP_LOCKED", "Too many wrong codes. Request a new one.");
      }
      if (!otpMatches(phone, code, row.code_hash)) {
        await tx.query(`UPDATE otp_challenges SET attempts = attempts + 1 WHERE id = $1`, [row.id]);
        throw new ApiError(401, "OTP_INVALID", "Wrong code. Check and try again.");
      }
      await tx.query(`UPDATE otp_challenges SET consumed_at = now() WHERE id = $1`, [row.id]);

      const user = await tx.query<{ id: string; role: string; name: string }>(
        `INSERT INTO users (role, name, phone) VALUES ('student', $1, $2)
         ON CONFLICT (phone) DO UPDATE SET updated_at = now()
         RETURNING id, role, name`,
        [name ?? "Student", phone]
      );
      await tx.query(
        `INSERT INTO student_profiles (user_id) VALUES ($1) ON CONFLICT DO NOTHING`,
        [user.rows[0].id]
      );

      const { token, tokenHash } = newSessionToken();
      await tx.query(
        `INSERT INTO auth_sessions (user_id, token_hash, expires_at)
         VALUES ($1, $2, now() + interval '30 days')`,
        [user.rows[0].id, tokenHash]
      );
      return { token, user: user.rows[0] };
    });

    return json(
      { user: { id: session.user.id, role: session.user.role, name: session.user.name } },
      200,
      { "Set-Cookie": sessionCookie(session.token) }
    );
  } catch (error) {
    return errorResponse(error);
  }
}
