import { pgTable, uuid, text, char, bigint, timestamp, check, unique, index, foreignKey } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { employees } from "../employees/employees.schema.js";
import { users } from "../auth/users.schema.js";

export const wallets = pgTable(
  "wallets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    employerId: uuid("employer_id").notNull(),
    employeeId: uuid("employee_id").notNull().unique(),
    currency: char("currency", { length: 3 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      name: "wallets_employee_employer_fk",
      columns: [t.employeeId, t.employerId],
      foreignColumns: [employees.id, employees.employerId],
    }),
    unique("wallets_id_employer_unique").on(t.id, t.employerId),
  ],
);

export const walletTransactions = pgTable(
  "wallet_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    employerId: uuid("employer_id").notNull(),
    walletId: uuid("wallet_id").notNull(),
    type: text("type").notNull(),
    amountPaise: bigint("amount_paise", { mode: "number" }).notNull(),
    currency: char("currency", { length: 3 }).notNull(),
    reason: text("reason").notNull(),
    note: text("note"),
    idempotencyKey: text("idempotency_key").notNull(),
    createdBy: uuid("created_by").references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    foreignKey({
      name: "wallet_tx_wallet_employer_fk",
      columns: [t.walletId, t.employerId],
      foreignColumns: [wallets.id, wallets.employerId],
    }),
    unique("wallet_tx_wallet_idem_unique").on(t.walletId, t.idempotencyKey),
    check("wallet_tx_type_check", sql`${t.type} IN ('credit','debit')`),
    check("wallet_tx_amount_check", sql`${t.amountPaise} > 0`),
    check("wallet_tx_reason_check", sql`${t.reason} IN ('allocation','claim_payout','adjustment','reversal')`),
    index("wallet_tx_wallet_created_idx").on(t.walletId, t.createdAt),
  ],
);

//idempotency key is used to ensure that the same transaction is not processed multiple times. It is a unique identifier for each transaction request.
//1. Look for an existing row with this wallet and this key
//2. If it exists, return that row and do not process the transaction again
//different details             →  422 error (key reused for a different request)
//3. If not found: insert the new row