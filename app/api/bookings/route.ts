import { requireUser } from "@/lib/server/auth";
import { createBooking } from "@/lib/server/bookings";
import { withTransaction } from "@/lib/server/db";
import { badRequest } from "@/lib/server/errors";
import { clientIp, errorResponse, json, readJson, requireIdempotencyKey } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { bookingRequestSchema } from "@/lib/server/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await requireUser(request, ["student"]);
    rateLimit(`booking:${user.id}`, 20, 60_000);
    rateLimit(`booking-ip:${clientIp(request)}`, 60, 60_000);
    const idempotencyKey = requireIdempotencyKey(request);
    const parsed = bookingRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) throw badRequest(parsed.error.issues[0]?.message ?? "Invalid booking request.");
    if (!parsed.data.recordingConsent) {
      throw badRequest("Recording consent is required so sessions stay safe and reviewable.");
    }
    const result = await withTransaction((tx) =>
      createBooking(tx, { studentId: user.id, idempotencyKey, request: parsed.data })
    );
    return json(result, result.replayed ? 200 : 201);
  } catch (error) {
    return errorResponse(error);
  }
}
