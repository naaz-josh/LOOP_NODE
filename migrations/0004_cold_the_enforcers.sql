CREATE TABLE "wallet_transactions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"employer_id" uuid NOT NULL,
	"wallet_id" uuid NOT NULL,
	"type" text NOT NULL,
	"amount_paise" bigint NOT NULL,
	"currency" char(3) NOT NULL,
	"reason" text NOT NULL,
	"note" text,
	"idempotency_key" text NOT NULL,
	"created_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wallet_tx_wallet_idem_unique" UNIQUE("wallet_id","idempotency_key"),
	CONSTRAINT "wallet_tx_type_check" CHECK ("wallet_transactions"."type" IN ('credit','debit')),
	CONSTRAINT "wallet_tx_amount_check" CHECK ("wallet_transactions"."amount_paise" > 0),
	CONSTRAINT "wallet_tx_reason_check" CHECK ("wallet_transactions"."reason" IN ('allocation','claim_payout','adjustment','reversal'))
);
--> statement-breakpoint
CREATE TABLE "wallets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"employer_id" uuid NOT NULL,
	"employee_id" uuid NOT NULL,
	"currency" char(3) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "wallets_employee_id_unique" UNIQUE("employee_id"),
	CONSTRAINT "wallets_id_employer_unique" UNIQUE("id","employer_id")
);
--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_transactions_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wallet_transactions" ADD CONSTRAINT "wallet_tx_wallet_employer_fk" FOREIGN KEY ("wallet_id","employer_id") REFERENCES "public"."wallets"("id","employer_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_employee_employer_fk" FOREIGN KEY ("employee_id","employer_id") REFERENCES "public"."employees"("id","employer_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "wallet_tx_wallet_created_idx" ON "wallet_transactions" USING btree ("wallet_id","created_at");