import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/server/auth";
import { getPool } from "@/lib/server/db";
import { badRequest, conflict } from "@/lib/server/errors";
import { errorResponse, json, readJson, requireIdempotencyKey } from "@/lib/server/http";
import { createBkashPayment } from "@/lib/server/payments/bkash";
import { rateLimit } from "@/lib/server/rate-limit";
import { rechargeRequestSchema } from "@/lib/server/validation";

export const dynamic = "force-dynamic";

/**
 * Start a wallet recharge. Creates a pending intent first, then a bKash
 * checkout. The wallet is credited only after server-to-server verification
 * in the webhook/return path (see creditVerifiedRecharge).
 */
export async function POST(request: Request) {
  try {
    const user = await requireUser(request, ["student"]);
    rateLimit(`recharge:${user.id}`, 10, 60_000);
    const idempotencyKey = requireIdempotencyKey(request);
    const parsed = rechargeRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) throw badRequest(parsed.error.issues[0]?.message ?? "Invalid amount.");

    const amountPoisha = parsed.data.amountTaka * 100;
    const merchantInvoice = `LX-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`.toUpperCase();
    const pool = getPool();

    const existing = await pool.query(
      `SELECT merchant_invoice, amount_poisha, gateway_payment_id, status
         FROM payment_intents WHERE idempotency_key = $1`,
      [idempotencyKey]
    );
    if (existing.rows[0]) {
      if (Number(existing.rows[0].amount_poisha) !== amountPoisha) {
        throw conflict("IDEMPOTENCY_KEY_REUSED", "This Idempotency-Key was used for a different amount.");
      }
      return json({ merchantInvoice: existing.rows[0].merchant_invoice, status: existing.rows[0].status, replayed: true });
    }

    await pool.query(
      `INSERT INTO payment_intents (user_id, purpose, amount_poisha, merchant_invoice, idempotency_key)
       VALUES ($1, 'wallet_recharge', $2, $3, $4)`,
      [user.id, amountPoisha, merchantInvoice, idempotencyKey]
    );

    const site = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
    const payment = await createBkashPayment({
      amountTaka: parsed.data.amountTaka,
      merchantInvoice,
      callbackUrl: `${site}/wallet`,
      payerReference: user.phone,
    });
    await pool.query(
      `UPDATE payment_intents SET gateway_payment_id = $2, updated_at = now()
        WHERE merchant_invoice = $1`,
      [merchantInvoice, payment.paymentId]
    );

    return json({ merchantInvoice, bkashUrl: payment.bkashUrl, status: "pending" }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
