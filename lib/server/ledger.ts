import type { Queryable } from "./db";
import { badRequest } from "./errors";

/**
 * Double-entry ledger posting.
 *
 * Sign convention: credit increases an account balance, debit decreases it.
 * balance = total credits - total debits. User accounts (wallet, teacher
 * payable) have a DB CHECK that they can never go negative; system accounts
 * (gateway clearing, promo expense) may go negative by design.
 */

export type AccountKind =
  | "student_wallet"
  | "teacher_payable"
  | "booking_hold"
  | "platform_revenue"
  | "gateway_clearing"
  | "promo_expense";

export interface JournalLineInput {
  accountId: string;
  direction: "debit" | "credit";
  amountPoisha: number;
}

export function assertBalanced(lines: JournalLineInput[]): void {
  if (lines.length < 2) throw badRequest("A journal needs at least two lines.");
  let debits = 0;
  let credits = 0;
  for (const line of lines) {
    if (!Number.isInteger(line.amountPoisha) || line.amountPoisha <= 0) {
      throw badRequest("Ledger amounts must be positive integer poisha.");
    }
    if (line.direction === "debit") debits += line.amountPoisha;
    else credits += line.amountPoisha;
  }
  if (debits !== credits) throw badRequest(`Journal is not balanced: ${debits} != ${credits}.`);
}

export async function getOrCreateAccount(
  tx: Queryable,
  kind: AccountKind,
  ownerUserId: string | null
): Promise<string> {
  const found = await tx.query<{ id: string }>(
    `SELECT id FROM ledger_accounts
      WHERE kind = $1 AND owner_user_id IS NOT DISTINCT FROM $2`,
    [kind, ownerUserId]
  );
  if (found.rows[0]) return found.rows[0].id;
  const inserted = await tx.query<{ id: string }>(
    `INSERT INTO ledger_accounts (kind, owner_user_id) VALUES ($1, $2)
     ON CONFLICT DO NOTHING RETURNING id`,
    [kind, ownerUserId]
  );
  if (inserted.rows[0]) return inserted.rows[0].id;
  const again = await tx.query<{ id: string }>(
    `SELECT id FROM ledger_accounts
      WHERE kind = $1 AND owner_user_id IS NOT DISTINCT FROM $2`,
    [kind, ownerUserId]
  );
  return again.rows[0].id;
}

/**
 * Post one balanced journal inside the caller's transaction.
 * Accounts are locked in sorted id order so concurrent journals cannot deadlock.
 * The journal idempotency key is unique: a replay fails the insert and the
 * caller's transaction retry turns it into a stored-response replay.
 */
export async function postJournal(
  tx: Queryable,
  input: {
    kind: string;
    bookingId?: string | null;
    idempotencyKey: string;
    memo: string;
    lines: JournalLineInput[];
  }
): Promise<string> {
  assertBalanced(input.lines);

  const journal = await tx.query<{ id: string }>(
    `INSERT INTO journal_entries (kind, booking_id, idempotency_key, memo)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [input.kind, input.bookingId ?? null, input.idempotencyKey, input.memo]
  );
  const journalId = journal.rows[0].id;

  const accountIds = [...new Set(input.lines.map((l) => l.accountId))].sort();
  const balances = new Map<string, number>();
  for (const accountId of accountIds) {
    const row = await tx.query<{ balance_poisha: string }>(
      `SELECT balance_poisha FROM ledger_accounts WHERE id = $1 FOR UPDATE`,
      [accountId]
    );
    if (!row.rows[0]) throw badRequest("Ledger account does not exist.");
    balances.set(accountId, Number(row.rows[0].balance_poisha));
  }

  for (const line of input.lines) {
    const delta = line.direction === "credit" ? line.amountPoisha : -line.amountPoisha;
    const balanceAfter = (balances.get(line.accountId) ?? 0) + delta;
    balances.set(line.accountId, balanceAfter);
    await tx.query(
      `INSERT INTO ledger_lines (journal_id, account_id, direction, amount_poisha, balance_after)
       VALUES ($1, $2, $3, $4, $5)`,
      [journalId, line.accountId, line.direction, line.amountPoisha, balanceAfter]
    );
  }

  for (const accountId of accountIds) {
    await tx.query(
      `UPDATE ledger_accounts
          SET balance_poisha = $2, version = version + 1
        WHERE id = $1`,
      [accountId, balances.get(accountId)]
    );
  }
  return journalId;
}

/* ---------------------------------------------------------- journal shapes */

export const rechargeLines = (gatewayClearing: string, studentWallet: string, amount: number): JournalLineInput[] => [
  { accountId: gatewayClearing, direction: "debit", amountPoisha: amount },
  { accountId: studentWallet, direction: "credit", amountPoisha: amount },
];

export function bookingHoldLines(input: {
  studentWallet: string;
  bookingHold: string;
  promoExpense: string;
  paidPoisha: number;
  discountPoisha: number;
}): JournalLineInput[] {
  const lines: JournalLineInput[] = [
    { accountId: input.studentWallet, direction: "debit", amountPoisha: input.paidPoisha },
    { accountId: input.bookingHold, direction: "credit", amountPoisha: input.paidPoisha },
  ];
  if (input.discountPoisha > 0) {
    // Discount is a marketing cost; the teacher is still paid in full.
    lines.push(
      { accountId: input.promoExpense, direction: "debit", amountPoisha: input.discountPoisha },
      { accountId: input.bookingHold, direction: "credit", amountPoisha: input.discountPoisha }
    );
  }
  return lines;
}

export function bookingReleaseLines(input: {
  bookingHold: string;
  teacherPayable: string;
  platformRevenue: string;
  gatewayClearing: string;
  listPricePoisha: number;
  teacherPayoutPoisha: number;
  commissionPoisha: number;
  gatewayReservePoisha: number;
}): JournalLineInput[] {
  const lines: JournalLineInput[] = [
    { accountId: input.bookingHold, direction: "debit", amountPoisha: input.listPricePoisha },
    { accountId: input.teacherPayable, direction: "credit", amountPoisha: input.teacherPayoutPoisha },
    { accountId: input.platformRevenue, direction: "credit", amountPoisha: input.commissionPoisha },
  ];
  if (input.gatewayReservePoisha > 0) {
    lines.push({
      accountId: input.gatewayClearing,
      direction: "credit",
      amountPoisha: input.gatewayReservePoisha,
    });
  }
  return lines;
}

export function refundLines(input: {
  bookingHold: string;
  studentWallet: string;
  promoExpense: string;
  listPricePoisha: number;
  paidPoisha: number;
  discountPoisha: number;
}): JournalLineInput[] {
  const lines: JournalLineInput[] = [
    { accountId: input.bookingHold, direction: "debit", amountPoisha: input.listPricePoisha },
    { accountId: input.studentWallet, direction: "credit", amountPoisha: input.paidPoisha },
  ];
  if (input.discountPoisha > 0) {
    lines.push({
      accountId: input.promoExpense,
      direction: "credit",
      amountPoisha: input.discountPoisha,
    });
  }
  return lines;
}

export const payoutLines = (teacherPayable: string, gatewayClearing: string, amount: number): JournalLineInput[] => [
  { accountId: teacherPayable, direction: "debit", amountPoisha: amount },
  { accountId: gatewayClearing, direction: "credit", amountPoisha: amount },
];
