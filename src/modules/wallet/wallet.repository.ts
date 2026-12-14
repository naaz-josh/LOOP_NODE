import { and, desc, eq, sql } from "drizzle-orm";
import { db, type DbExecutor } from "../../shared/db.js";
import { AppError } from "../../shared/errors.js";
import { wallets, walletTransactions } from "./wallet.schema.js";

export type ApplyInput = {
  employerId: string;
  employeeId: string;
  currency: string;
  type: "credit" | "debit";
  amountPaise: number;
  reason: "allocation" | "claim_payout" | "adjustment" | "reversal";
  note?: string;
  idempotencyKey: string;
  createdBy: string;
};

// Balance = credits minus debits. Runs inside whatever executor it is given.
async function balanceOf(executor: DbExecutor, walletId: string): Promise<number> {
  const [row] = await executor
    .select({
      balance: sql<string>`coalesce(sum(case when ${walletTransactions.type} = 'credit'
        then ${walletTransactions.amountPaise} else -${walletTransactions.amountPaise} end), 0)::text`,
    })
    .from(walletTransactions)
    .where(eq(walletTransactions.walletId, walletId));
  return Number(row?.balance ?? 0);
}

//CASE WHEN type = 'credit' THEN amount_paise ELSE -amount_paise END turns each row into a signed number:

export const walletRepository = {
  async findByEmployee(employerId: string, employeeId: string) {
    const [row] = await db
      .select()
      .from(wallets)
      .where(and(eq(wallets.employeeId, employeeId), eq(wallets.employerId, employerId)))
      .limit(1);
    return row ?? null;
  },

  balance: (walletId: string) => balanceOf(db, walletId),

  async listTransactions(walletId: string, limit: number, offset: number) {
    const where = eq(walletTransactions.walletId, walletId);
    const [data, counted] = await Promise.all([
      db.select().from(walletTransactions).where(where)
        .orderBy(desc(walletTransactions.createdAt), desc(walletTransactions.id))
        .limit(limit).offset(offset),
      db.select({ total: sql<number>`count(*)::int` }).from(walletTransactions).where(where),
    ]);
    return { data, total: counted[0]?.total ?? 0 };
  },

  async applyTransaction(input: ApplyInput) {
    return db.transaction(async (tx) => {
      // 1. Make sure the wallet exists (safe if two requests race to create it)
      await tx
        .insert(wallets)
        .values({ employerId: input.employerId, employeeId: input.employeeId, currency: input.currency })
        .onConflictDoNothing({ target: wallets.employeeId });

      // 2. Lock this wallet's row. Anyone else touching this wallet now waits.
      const [wallet] = await tx
        .select()
        .from(wallets)
        .where(and(eq(wallets.employeeId, input.employeeId), eq(wallets.employerId, input.employerId)))
        .for("update");
      if (!wallet) throw AppError.notFound("Wallet");

      const current = await balanceOf(tx, wallet.id);

      // 3. Idempotency: have we already processed this key?
      const [existing] = await tx
        .select()
        .from(walletTransactions)
        .where(and(
          eq(walletTransactions.walletId, wallet.id),
          eq(walletTransactions.idempotencyKey, input.idempotencyKey),
        ))
        .limit(1);

      if (existing) {
        const same =
          existing.type === input.type &&
          existing.amountPaise === input.amountPaise &&
          existing.reason === input.reason;
        if (!same) {
          throw AppError.unprocessable("idempotency_conflict", "Idempotency key was already used for a different request");
        }
        return { transaction: existing, balancePaise: current, replayed: true };
      }

      // 4. Money rule: never go below zero
      if (input.type === "debit" && current < input.amountPaise) {
        throw AppError.unprocessable("insufficient_funds", "Wallet balance is too low");
      }

      // 5. Insert the ledger row
      const [row] = await tx
        .insert(walletTransactions)
        .values({
          employerId: input.employerId,
          walletId: wallet.id,
          type: input.type,
          amountPaise: input.amountPaise,
          currency: wallet.currency,
          reason: input.reason,
          note: input.note,
          idempotencyKey: input.idempotencyKey,
          createdBy: input.createdBy,
        })
        .returning();

      const balancePaise = input.type === "credit" ? current + input.amountPaise : current - input.amountPaise;
      return { transaction: row!, balancePaise, replayed: false };
    });
  },
};