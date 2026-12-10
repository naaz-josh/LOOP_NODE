import { pgTable, uuid, text, boolean, timestamp, check, index } from "drizzle-orm/pg-core";
import { employers } from "../employers/employer.schema.js";
import { sql } from "drizzle-orm";


export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    phone: text("phone").notNull().unique(),
    role: text("role").notNull(),
    employerId: uuid("employer_id").references(() => employers.id),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    check("users_role_check", sql`${t.role} IN ('employee','hr_admin','op_admin','doctor')`),
    check(
      "users_employer_matches_role",
      sql`(${t.role} IN ('employee','hr_admin') AND ${t.employerId} IS NOT NULL)
          OR (${t.role} IN ('op_admin','doctor') AND ${t.employerId} IS NULL)`,
    ),
    check("users_phone_format_check", sql`${t.phone} ~ '^\\+[1-9][0-9]{7,14}$'`),
    index("users_employer_idx").on(t.employerId)
  
  ],
);