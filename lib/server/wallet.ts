import type { Queryable } from "./db";
import { ApiError } from "./errors";
import { getOrCreateAccount, postJournal, rechargeLines } from "./ledger";

/**
 * Credit a wallet recharge after server-to-server gateway verification.
 * Idempotent: the same gateway transaction can be delivered by webhook,
 * browser return and reconciliation, and only credits once.
 * Caller wraps in a transaction.
 */
export async function creditVerifiedRecharge(
  tx: Queryable,
  input: { merchantInvoice: string; gatewayTxnId: string; amountPoisha: number }
): Promise<{ credited: boolean; userId: string }> {
  const intent = await tx.query<{
    id: string;
    user_id: string;
    amount_poisha: string;
    status: string;
  }>(
    `SELECT id, user_id, amount_poisha, status FROM payment_intents
      WHERE merchant_invoice = $1 FOR UPDATE`,
    [input.merchantInvoice]
  );
  const row = intent.rows[0];
  if (!row) throw new ApiError(404, "INTENT_NOT_FOUND", "Unknown payment reference.");
  if (row.status === "completed") return { credited: false, userId: row.user_id };
  if (Number(row.amount_poisha) !== input.amountPoisha) {
    // Amount mismatch is a fraud/bug signal: never credit, alert via audit.
    await tx.query(
      `INSERT INTO audit_log (action, entity, entity_id, details)
       VALUES ('payment.amount_mismatch', 'payment_intent', $1, $2::jsonb)`,
      [row.id, JSON.stringify({ expected: row.amount_poisha, got: input.amountPoisha })]
    );
    throw new ApiError(409, "AMOUNT_MISMATCH", "Payment amount does not match. Support has been notified.");
  }

  const [gatewayClearing, studentWallet] = await Promise.all([
    getOrCreateAccount(tx, "gateway_clearing", null),
    getOrCreateAccount(tx, "student_wallet", row.user_id),
  ]);
  await postJournal(tx, {
    kind: "recharge",
    idempotencyKey: `bkash-recharge:${input.gatewayTxnId}`,
    memo: "Wallet recharge via bKash",
    lines: rechargeLines(gatewayClearing, studentWallet, input.amountPoisha),
  });
  await tx.query(
    `UPDATE payment_intents
        SET status = 'completed', gateway_txn_id = $2, updated_at = now()
      WHERE id = $1`,
    [row.id, input.gatewayTxnId]
  );
  return { credited: true, userId: row.user_id };
}

export async function walletSummary(tx: Queryable, userId: string) {
  const accountId = await getOrCreateAccount(tx, "student_wallet", userId);
  const balance = await tx.query<{ balance_poisha: string }>(
    `SELECT balance_poisha FROM ledger_accounts WHERE id = $1`,
    [accountId]
  );
  const history = await tx.query<{
    id: string;
    direction: string;
    amount_poisha: string;
    balance_after: string;
    memo: string;
    created_at: string;
  }>(
    `SELECT l.id, l.direction, l.amount_poisha, l.balance_after, j.memo, l.created_at
       FROM ledger_lines l
       JOIN journal_entries j ON j.id = l.journal_id
      WHERE l.account_id = $1
      ORDER BY l.created_at DESC
      LIMIT 50`,
    [accountId]
  );
  return {
    balancePoisha: Number(balance.rows[0]?.balance_poisha ?? 0),
    transactions: history.rows.map((row) => ({
      id: row.id,
      signedAmountPoisha:
        row.direction === "credit" ? Number(row.amount_poisha) : -Number(row.amount_poisha),
      balanceAfterPoisha: Number(row.balance_after),
      memo: row.memo,
      createdAt: new Date(row.created_at).toISOString(),
    })),
  };
}
