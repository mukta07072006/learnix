import { ApiError, notConfigured } from "../errors";

/**
 * bKash Tokenized Checkout adapter (sandbox first).
 * Verify endpoint paths/fields against your merchant documentation before
 * going live; fees and the collect-and-disburse model need the checks in
 * docs/ARCHITECTURE.md §11. This adapter never fakes a success: without
 * credentials every call throws SERVICE_NOT_CONFIGURED.
 */

interface BkashConfig {
  baseUrl: string;
  appKey: string;
  appSecret: string;
  username: string;
  password: string;
}

function config(): BkashConfig {
  const cfg = {
    baseUrl: process.env.BKASH_BASE_URL ?? "",
    appKey: process.env.BKASH_APP_KEY ?? "",
    appSecret: process.env.BKASH_APP_SECRET ?? "",
    username: process.env.BKASH_USERNAME ?? "",
    password: process.env.BKASH_PASSWORD ?? "",
  };
  if (!cfg.baseUrl || !cfg.appKey || !cfg.appSecret || !cfg.username || !cfg.password) {
    throw notConfigured("bKash payments");
  }
  return cfg;
}

export function bkashConfigured(): boolean {
  try {
    config();
    return true;
  } catch {
    return false;
  }
}

let cachedToken: { value: string; expiresAt: number } | undefined;

async function grantToken(cfg: BkashConfig): Promise<string> {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  const response = await fetch(`${cfg.baseUrl}/tokenized/checkout/token/grant`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      username: cfg.username,
      password: cfg.password,
    },
    body: JSON.stringify({ app_key: cfg.appKey, app_secret: cfg.appSecret }),
    signal: AbortSignal.timeout(10_000),
  });
  const data = (await response.json().catch(() => ({}))) as { id_token?: string; expires_in?: number };
  if (!response.ok || !data.id_token) {
    throw new ApiError(502, "GATEWAY_ERROR", "Payment gateway is unavailable. Try again shortly.");
  }
  cachedToken = { value: data.id_token, expiresAt: Date.now() + ((data.expires_in ?? 3600) - 60) * 1000 };
  return data.id_token;
}

async function bkashPost(path: string, body: Record<string, unknown>): Promise<Record<string, unknown>> {
  const cfg = config();
  const token = await grantToken(cfg);
  const response = await fetch(`${cfg.baseUrl}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: token,
      "X-APP-Key": cfg.appKey,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15_000),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    throw new ApiError(502, "GATEWAY_ERROR", "Payment gateway is unavailable. Try again shortly.");
  }
  return data;
}

export async function createBkashPayment(input: {
  amountTaka: number;
  merchantInvoice: string;
  callbackUrl: string;
  payerReference: string;
}): Promise<{ paymentId: string; bkashUrl: string }> {
  const data = await bkashPost("/tokenized/checkout/create", {
    mode: "0011",
    payerReference: input.payerReference,
    callbackURL: input.callbackUrl,
    amount: String(input.amountTaka),
    currency: "BDT",
    intent: "sale",
    merchantInvoiceNumber: input.merchantInvoice,
  });
  const paymentId = String(data.paymentID ?? "");
  const bkashUrl = String(data.bkashURL ?? "");
  if (!paymentId || !bkashUrl) {
    throw new ApiError(502, "GATEWAY_ERROR", "Could not start the payment. Try again shortly.");
  }
  return { paymentId, bkashUrl };
}

export interface BkashPaymentStatus {
  paymentId: string;
  trxId: string;
  merchantInvoice: string;
  amountPoisha: number;
  completed: boolean;
}

/** Server-to-server truth. Redirects and callbacks are never trusted alone. */
export async function queryBkashPayment(paymentId: string): Promise<BkashPaymentStatus> {
  const data = await bkashPost("/tokenized/checkout/payment/status", { paymentID: paymentId });
  const amountTaka = Number(data.amount ?? NaN);
  return {
    paymentId: String(data.paymentID ?? paymentId),
    trxId: String(data.trxID ?? ""),
    merchantInvoice: String(data.merchantInvoiceNumber ?? ""),
    amountPoisha: Number.isFinite(amountTaka) ? Math.round(amountTaka * 100) : -1,
    completed: String(data.transactionStatus ?? "") === "Completed",
  };
}
