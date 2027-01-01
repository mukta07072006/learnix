import { describe, expect, it } from "vitest";
import { quoteSessionPoisha } from "@/lib/domain/pricing";
import { settleMissedSession } from "@/lib/domain/sessionRules";
import {
  assertBalanced,
  bookingHoldLines,
  bookingReleaseLines,
  refundLines,
} from "@/lib/server/ledger";
import { rateLimit, resetRateLimitsForTest } from "@/lib/server/rate-limit";

describe("pricing in poisha", () => {
  it("splits the list price into teacher, commission and gateway reserve", () => {
    const q = quoteSessionPoisha(false);
    expect(q.listPrice).toBe(17_500);
    expect(q.teacherPayout + q.commission + q.gatewayReserve).toBe(q.listPrice);
    expect(q.total).toBe(17_500);
  });

  it("first-session discount does not cut teacher payout", () => {
    const q = quoteSessionPoisha(true);
    expect(q.discount).toBe(8_800);
    expect(q.total).toBe(8_700);
    expect(q.teacherPayout).toBe(13_300);
  });
});

describe("journal shapes balance", () => {
  it("booking hold with discount", () => {
    expect(() =>
      assertBalanced(
        bookingHoldLines({
          studentWallet: "w",
          bookingHold: "h",
          promoExpense: "p",
          paidPoisha: 8_700,
          discountPoisha: 8_800,
        })
      )
    ).not.toThrow();
  });

  it("release and refund", () => {
    const q = quoteSessionPoisha(true);
    expect(() =>
      assertBalanced(
        bookingReleaseLines({
          bookingHold: "h",
          teacherPayable: "t",
          platformRevenue: "r",
          gatewayClearing: "g",
          listPricePoisha: q.listPrice,
          teacherPayoutPoisha: q.teacherPayout,
          commissionPoisha: q.commission,
          gatewayReservePoisha: q.gatewayReserve,
        })
      )
    ).not.toThrow();
    expect(() =>
      assertBalanced(
        refundLines({
          bookingHold: "h",
          studentWallet: "w",
          promoExpense: "p",
          listPricePoisha: q.listPrice,
          paidPoisha: q.total,
          discountPoisha: q.discount,
        })
      )
    ).not.toThrow();
  });

  it("rejects unbalanced and float journals", () => {
    expect(() =>
      assertBalanced([
        { accountId: "a", direction: "debit", amountPoisha: 100 },
        { accountId: "b", direction: "credit", amountPoisha: 99 },
      ])
    ).toThrow();
    expect(() =>
      assertBalanced([
        { accountId: "a", direction: "debit", amountPoisha: 10.5 },
        { accountId: "b", direction: "credit", amountPoisha: 10.5 },
      ])
    ).toThrow();
  });
});

describe("session settlement", () => {
  it("refunds when the teacher does not join, not when the student does not", () => {
    expect(settleMissedSession({ paid: 175, studentJoined: true, teacherJoined: false }).refund).toBe(175);
    expect(settleMissedSession({ paid: 175, studentJoined: false, teacherJoined: true }).refund).toBe(0);
  });
});

describe("rate limit", () => {
  it("blocks after the limit in a window", () => {
    resetRateLimitsForTest();
    rateLimit("otp:test", 2, 60_000, 1_000);
    rateLimit("otp:test", 2, 60_000, 1_001);
    expect(() => rateLimit("otp:test", 2, 60_000, 1_002)).toThrow(/Too many/);
    expect(() => rateLimit("otp:test", 2, 60_000, 61_001)).not.toThrow();
  });
});
