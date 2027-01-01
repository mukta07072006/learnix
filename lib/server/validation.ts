import { z } from "zod";

/** Bangladesh mobile in E.164. The only login identity. */
export const phoneSchema = z.string().regex(/^\+8801[3-9]\d{8}$/, "Enter a valid Bangladesh mobile number.");

/** Prices are never accepted from the client; unknown fields are stripped. */
export const bookingRequestSchema = z.object({
  slotId: z.string().uuid(),
  subjectId: z.enum(["hsc-physics", "hsc-chemistry", "hsc-math"]),
  topic: z.string().trim().min(1).max(160),
  recordingConsent: z.boolean(),
});

export const rechargeRequestSchema = z.object({
  // Taka from the UI, converted to poisha server-side. Bounded to stop abuse/typos.
  amountTaka: z.number().int().min(50).max(10_000),
});

export const otpRequestSchema = z.object({ phone: phoneSchema });

export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: z.string().regex(/^\d{6}$/),
  name: z.string().trim().min(1).max(120).optional(),
});

export type BookingRequest = z.infer<typeof bookingRequestSchema>;
