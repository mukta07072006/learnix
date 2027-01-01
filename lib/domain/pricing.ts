import type { Taka } from "./types";

/**
 * Pricing rules (Blueprint 8). Server-side only for anything that charges.
 * All amounts are integer taka. A client-sent price is never trusted.
 */

export const PRICING = {
  sessionMinutes: 30,
  /** 175 = 133 teacher + 35 commission + 7 gateway. Hypothesis, not fixed. */
  studentPrice: 175,
  teacherPayout: 133,
  commissionRate: 0.2,
  /** First session with a given teacher: 50% off, one time. */
  firstSessionDiscountRate: 0.5,
} as const;

export interface Quote {
  listPrice: Taka;
  discount: Taka;
  total: Taka;
  commission: Taka;
  teacherPayout: Taka;
}

/**
 * Quote a single session. `isFirstSessionWithTeacher` blocks the repeat
 * discount abuse case from Blueprint 6.6.
 */
export function quoteSession(isFirstSessionWithTeacher: boolean): Quote {
  const listPrice = PRICING.studentPrice;
  const discount = isFirstSessionWithTeacher
    ? Math.round(listPrice * PRICING.firstSessionDiscountRate)
    : 0;
  const total = listPrice - discount;
  const commission = Math.round(listPrice * PRICING.commissionRate);

  // The teacher is paid the full amount even when the student pays half.
  // The discount is a marketing cost, not a teacher cost.
  return {
    listPrice,
    discount,
    total,
    commission,
    teacherPayout: PRICING.teacherPayout,
  };
}

/** Poisha quote used by the server/ledger. 1 taka = 100 poisha. */
export interface QuotePoisha {
  listPrice: number;
  discount: number;
  total: number;
  commission: number;
  teacherPayout: number;
  /** Remainder of the list price reserved for gateway fees. */
  gatewayReserve: number;
}

export function quoteSessionPoisha(isFirstSessionWithTeacher: boolean): QuotePoisha {
  const q = quoteSession(isFirstSessionWithTeacher);
  const listPrice = q.listPrice * 100;
  const commission = q.commission * 100;
  const teacherPayout = q.teacherPayout * 100;
  return {
    listPrice,
    discount: q.discount * 100,
    total: q.total * 100,
    commission,
    teacherPayout,
    gatewayReserve: listPrice - commission - teacherPayout,
  };
}
