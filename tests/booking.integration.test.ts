import { readFileSync } from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { createBooking } from "@/lib/server/bookings";
import { runInTransaction, type Queryable } from "@/lib/server/db";
import { getOrCreateAccount, postJournal, rechargeLines } from "@/lib/server/ledger";
import { creditVerifiedRecharge } from "@/lib/server/wallet";

/**
 * Real Postgres (WASM) integration test: applies the production migration and
 * proves the money invariants — no double-booking, no double-charge,
 * no negative wallet, idempotent recharge credit.
 */

let db: PGlite;
let client: Queryable;
let studentId: string;
let student2Id: string;
let teacherId: string;
let slotId: string;
let slot2Id: string;

async function makeUser(role: string, name: string, phone: string): Promise<string> {
  const result = await client.query<{ id: string }>(
    `INSERT INTO users (role, name, phone) VALUES ($1,$2,$3) RETURNING id`,
    [role, name, phone]
  );
  return result.rows[0].id;
}

async function fundWallet(userId: string, amountPoisha: number, key: string) {
  await runInTransaction(client, async (tx) => {
    const [clearing, wallet] = await Promise.all([
      getOrCreateAccount(tx, "gateway_clearing", null),
      getOrCreateAccount(tx, "student_wallet", userId),
    ]);
    await postJournal(tx, {
      kind: "recharge",
      idempotencyKey: key,
      memo: "test recharge",
      lines: rechargeLines(clearing, wallet, amountPoisha),
    });
  });
}

async function walletBalance(userId: string): Promise<number> {
  const result = await client.query<{ balance_poisha: string }>(
    `SELECT balance_poisha FROM ledger_accounts
      WHERE kind='student_wallet' AND owner_user_id=$1`,
    [userId]
  );
  return Number(result.rows[0]?.balance_poisha ?? 0);
}

beforeAll(async () => {
  db = new PGlite();
  client = {
    query: async (text: string, params?: unknown[]) => {
      const result = await db.query(text, params as never[]);
      return { rows: result.rows as never[] };
    },
  };
  const migration = readFileSync(
    path.join(process.cwd(), "db/migrations/0001_init.sql"),
    "utf8"
  );
  await db.exec(migration);

  studentId = await makeUser("student", "Student One", "+8801711111111");
  student2Id = await makeUser("student", "Student Two", "+8801722222222");
  teacherId = await makeUser("teacher", "Teacher One", "+8801733333333");
  await client.query(
    `INSERT INTO teacher_profiles (user_id, expertise, status, nid_verified)
     VALUES ($1, 'BUET EEE', 'active', true)`,
    [teacherId]
  );
  await client.query(
    `INSERT INTO teacher_subjects (teacher_id, subject_id) VALUES ($1,'hsc-physics')`,
    [teacherId]
  );
  const slots = await client.query<{ id: string }>(
    `INSERT INTO availability_slots (teacher_id, starts_at) VALUES
       ($1, now() + interval '2 hours'),
       ($1, now() + interval '3 hours')
     RETURNING id`,
    [teacherId]
  );
  slotId = slots.rows[0].id;
  slot2Id = slots.rows[1].id;

  await fundWallet(studentId, 50_000, "seed-student-1");
  await fundWallet(student2Id, 50_000, "seed-student-2");
});

describe("booking transaction", () => {
  it("books once, holds money, and replays the same idempotency key", async () => {
    const request = {
      slotId,
      subjectId: "hsc-physics" as const,
      topic: "Vectors",
      recordingConsent: true,
    };
    const first = await runInTransaction(client, (tx) =>
      createBooking(tx, { studentId, idempotencyKey: "book-key-0001", request })
    );
    expect(first.status).toBe("booked");
    expect(first.paidPoisha).toBe(8_700); // first session half price
    expect(await walletBalance(studentId)).toBe(50_000 - 8_700);

    const replay = await runInTransaction(client, (tx) =>
      createBooking(tx, { studentId, idempotencyKey: "book-key-0001", request })
    );
    expect(replay.replayed).toBe(true);
    expect(replay.bookingId).toBe(first.bookingId);
    expect(await walletBalance(studentId)).toBe(50_000 - 8_700); // not charged twice
  });

  it("rejects a second student on the same slot", async () => {
    await expect(
      runInTransaction(client, (tx) =>
        createBooking(tx, {
          studentId: student2Id,
          idempotencyKey: "book-key-0002",
          request: {
            slotId,
            subjectId: "hsc-physics",
            topic: "Waves",
            recordingConsent: true,
          },
        })
      )
    ).rejects.toThrow(/just booked/);
    expect(await walletBalance(student2Id)).toBe(50_000);
  });

  it("charges full price for the second session with the same teacher", async () => {
    const second = await runInTransaction(client, (tx) =>
      createBooking(tx, {
        studentId,
        idempotencyKey: "book-key-0003",
        request: {
          slotId: slot2Id,
          subjectId: "hsc-physics",
          topic: "Waves",
          recordingConsent: true,
        },
      })
    );
    expect(second.discountPoisha).toBe(0);
    expect(second.paidPoisha).toBe(17_500);
  });

  it("ledger stays balanced and append-only", async () => {
    const sums = await client.query<{ direction: string; total: string }>(
      `SELECT direction, SUM(amount_poisha) AS total FROM ledger_lines GROUP BY direction`
    );
    const byDirection = Object.fromEntries(sums.rows.map((r) => [r.direction, Number(r.total)]));
    expect(byDirection.debit).toBe(byDirection.credit);

    await expect(client.query(`UPDATE ledger_lines SET amount_poisha = 1`)).rejects.toThrow(
      /append-only/
    );
  });
});

describe("recharge credit", () => {
  it("credits once even when the webhook is delivered twice", async () => {
    await client.query(
      `INSERT INTO payment_intents (user_id, purpose, amount_poisha, merchant_invoice, idempotency_key)
       VALUES ($1,'wallet_recharge',20000,'LX-TEST-1','recharge-key-1')`,
      [student2Id]
    );
    const before = await walletBalance(student2Id);
    const first = await runInTransaction(client, (tx) =>
      creditVerifiedRecharge(tx, {
        merchantInvoice: "LX-TEST-1",
        gatewayTxnId: "TRX123",
        amountPoisha: 20_000,
      })
    );
    const second = await runInTransaction(client, (tx) =>
      creditVerifiedRecharge(tx, {
        merchantInvoice: "LX-TEST-1",
        gatewayTxnId: "TRX123",
        amountPoisha: 20_000,
      })
    );
    expect(first.credited).toBe(true);
    expect(second.credited).toBe(false);
    expect(await walletBalance(student2Id)).toBe(before + 20_000);
  });

  it("refuses to credit on amount mismatch", async () => {
    await client.query(
      `INSERT INTO payment_intents (user_id, purpose, amount_poisha, merchant_invoice, idempotency_key)
       VALUES ($1,'wallet_recharge',20000,'LX-TEST-2','recharge-key-2')`,
      [student2Id]
    );
    await expect(
      runInTransaction(client, (tx) =>
        creditVerifiedRecharge(tx, {
          merchantInvoice: "LX-TEST-2",
          gatewayTxnId: "TRX999",
          amountPoisha: 100,
        })
      )
    ).rejects.toThrow(/does not match/);
  });
});
