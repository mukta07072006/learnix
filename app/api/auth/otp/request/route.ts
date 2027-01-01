import { generateOtp, hashOtp } from "@/lib/server/auth";
import { getPool } from "@/lib/server/db";
import { badRequest, notConfigured } from "@/lib/server/errors";
import { clientIp, errorResponse, json, readJson } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { otpRequestSchema } from "@/lib/server/validation";

export const dynamic = "force-dynamic";

/** Request a login OTP. Hashed at rest, 5-minute expiry, heavily rate-limited. */
export async function POST(request: Request) {
  try {
    const parsed = otpRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) throw badRequest(parsed.error.issues[0]?.message ?? "Invalid phone number.");
    const { phone } = parsed.data;
    rateLimit(`otp-phone:${phone}`, 3, 10 * 60_000);
    rateLimit(`otp-ip:${clientIp(request)}`, 10, 10 * 60_000);

    const smsConfigured = Boolean(process.env.SMS_API_URL && process.env.SMS_API_KEY);
    const devOtp = process.env.NODE_ENV !== "production" && process.env.ALLOW_DEV_OTP === "true";
    if (!smsConfigured && !devOtp) throw notConfigured("SMS login");

    const code = generateOtp();
    await getPool().query(
      `INSERT INTO otp_challenges (phone, code_hash, expires_at)
       VALUES ($1, $2, now() + interval '5 minutes')`,
      [phone, hashOtp(phone, code)]
    );

    if (smsConfigured) {
      const response = await fetch(process.env.SMS_API_URL as string, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.SMS_API_KEY}`,
        },
        body: JSON.stringify({
          to: phone,
          sender: process.env.SMS_SENDER_ID ?? "Learnix",
          message: `Your Learnix code is ${code}. It expires in 5 minutes.`,
        }),
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) throw badRequest("Could not send the code. Try again shortly.");
    }

    // Dev only, explicitly opted in, never in production.
    return json(devOtp && !smsConfigured ? { sent: true, devCode: code } : { sent: true });
  } catch (error) {
    return errorResponse(error);
  }
}
