import { withTransaction } from "@/lib/server/db";
import { badRequest } from "@/lib/server/errors";
import { errorResponse, json, readJson } from "@/lib/server/http";
import { queryBkashPayment } from "@/lib/server/payments/bkash";
import { rateLimit } from "@/lib/server/rate-limit";
import { clientIp } from "@/lib/server/http";
import { creditVerifiedRecharge } from "@/lib/server/wallet";

export const dynamic = "force-dynamic";

/**
 * bKash callback/webhook. The payload is treated as a hint only: we re-query
 * bKash server-to-server and credit solely on a verified Completed payment
 * whose amount and merchant invoice match our intent. Safe to deliver twice.
 */
export async function POST(request: Request) {
  try {
    rateLimit(`bkash-webhook:${clientIp(request)}`, 120, 60_000);
    const body = (await readJson(request)) as Record<string, unknown>;
    const paymentId = String(body.paymentID ?? body.paymentId ?? "");
    if (!paymentId) throw badRequest("Missing paymentID.");

    const status = await queryBkashPayment(paymentId);
    if (!status.completed) {
      return json({ received: true, credited: false, reason: "not_completed" });
    }
    if (!status.trxId || !status.merchantInvoice || status.amountPoisha <= 0) {
      throw badRequest("Gateway response is incomplete.");
    }
    const result = await withTransaction((tx) =>
      creditVerifiedRecharge(tx, {
        merchantInvoice: status.merchantInvoice,
        gatewayTxnId: status.trxId,
        amountPoisha: status.amountPoisha,
      })
    );
    return json({ received: true, credited: result.credited });
  } catch (error) {
    return errorResponse(error);
  }
}
