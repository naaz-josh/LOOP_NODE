import{pgTable,uuid,text,timestamp,check} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";


export const employers=pgTable("employers",{
    id:uuid("id").primaryKey().defaultRandom(),
    name:text("name").notNull(),
    currency:text("currency").notNull().default("INR"),
    status:text("status").notNull().default("active"),
    createdAt:timestamp("created_at").notNull().defaultNow(),
    updatedAt:timestamp("updated_at").notNull().defaultNow(),
},(t)=>[
    check("employers_status_check",sql`${t.status} IN ('active','inactive')`),
    check("employers_currency_check",sql`${t.currency} IN ('INR','USD','EUR','GBP','AUD','CAD','CHF','CNY','JPY','KRW','MXN','NZD','RUB','SAR','SGD','THB','TRY','ZAR')`),
])