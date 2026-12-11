import { z } from "zod";
import { paginationSchema } from "../../shared/pagination.js";

export const walletParamsSchema = z.object({ employerId: z.uuid(), employeeId: z.uuid() });

export const idempotencyKeySchema = z.string().trim().min(8).max(128);

const amountPaise = z.number().int().min(1).max(100_000_000); // up to ₹10 lakh per transaction

export const creditBodySchema = z.object({
  amountPaise,
  reason: z.enum(["allocation", "adjustment"]).default("allocation"),
  note: z.string().trim().max(500).optional(),
});

export const debitBodySchema = z.object({
  amountPaise,
  reason: z.enum(["adjustment"]).default("adjustment"),
  note: z.string().trim().max(500).optional(),
});

export const listTransactionsQuerySchema = paginationSchema;