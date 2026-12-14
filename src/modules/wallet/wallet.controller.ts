import type { Request, Response } from "express";
import { AppError } from "../../shared/errors.js";
import { walletService } from "./wallet.service.js";
import {
  creditBodySchema, debitBodySchema, idempotencyKeySchema,
  listTransactionsQuerySchema, walletParamsSchema,
} from "./wallet.validation.js";

export async function getWallet(req: Request, res: Response) {
  const { employerId, employeeId } = walletParamsSchema.parse(req.params);
  res.json(await walletService.getWallet(employerId, employeeId));
}

export async function listTransactions(req: Request, res: Response) {
  const { employerId, employeeId } = walletParamsSchema.parse(req.params);
  const { page, limit } = listTransactionsQuerySchema.parse(req.query);
  const { data, pagination } = await walletService.listTransactions(
    employerId,
    employeeId,
    page,
    limit,
  );
  res.json({ data, pagination });
}

function readIdempotencyKey(req: Request): string {
  return idempotencyKeySchema.parse(req.header("Idempotency-Key"));
}

function actorId(req: Request): string {
  if (!req.user) throw AppError.unauthorized('Missing user in request');
  return req.user.id;
}

export async function credit(req: Request, res: Response) {
  const { employerId, employeeId } = walletParamsSchema.parse(req.params);
  const body = creditBodySchema.parse(req.body);
  const result = await walletService.apply(employerId, employeeId, {
    type: "credit",
    ...body,
    idempotencyKey: readIdempotencyKey(req),
    createdBy: actorId(req),
  });
  res.status(result.replayed ? 200 : 201).json(result);
}

export async function debit(req: Request, res: Response) {
  const { employerId, employeeId } = walletParamsSchema.parse(req.params);
  const body = debitBodySchema.parse(req.body);
  const result = await walletService.apply(employerId, employeeId, {
    type: "debit",
    ...body,
    idempotencyKey: readIdempotencyKey(req),
    createdBy: actorId(req),
  });
  res.status(result.replayed ? 200 : 201).json(result);
}