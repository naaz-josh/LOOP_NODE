ALTER TABLE "users" ADD COLUMN "employer_id" uuid;--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_employer_id_employers_id_fk" FOREIGN KEY ("employer_id") REFERENCES "public"."employers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "users_employer_idx" ON "users" USING btree ("employer_id");--> statement-breakpoint
ALTER TABLE "employers" ADD CONSTRAINT "employers_status_check" CHECK ("employers"."status" IN ('active','inactive'));--> statement-breakpoint
ALTER TABLE "employers" ADD CONSTRAINT "employers_currency_check" CHECK ("employers"."currency" IN ('INR','USD','EUR','GBP','AUD','CAD','CHF','CNY','JPY','KRW','MXN','NZD','RUB','SAR','SGD','THB','TRY','ZAR'));--> statement-breakpoint
ALTER TABLE "users" ADD CONSTRAINT "users_employer_matches_role" CHECK (("users"."role" IN ('employee','hr_admin') AND "users"."employer_id" IS NOT NULL)
OR ("users"."role" IN ('op_admin','doctor') AND "users"."employer_id" IS NULL));