import{pgTable,uuid,text,timestamp,date,check,index,unique} from "drizzle-orm/pg-core";
import { employers } from "../employers/employer.schema.js";
import { users } from "../auth/users.schema.js";
import { sql } from "drizzle-orm";


export const employees=pgTable("employees",{
    id:uuid("id").primaryKey().defaultRandom(),
    employerId:uuid("employer_id").notNull().references(() => employers.id),
    userId:uuid("user_id").notNull().references(() => users.id),
    fullName:text("full_name").notNull(),
    email:text("email").notNull().unique(),
    phone:text("phone").notNull().unique(),
    dateOfJoining: date("date_of_joining", { mode: "string" }).notNull(),
    status:text("status").notNull().default("active"),
    createdAt:timestamp("created_at").notNull().defaultNow(),
    updatedAt:timestamp("updated_at").notNull().defaultNow(),
},(t)=>[
    unique("employees_id_employer_id_unique").on(t.id, t.employerId),
    check("employees_status_check",sql`${t.status} IN ('active','inactive')`),
    index("employees_employer_created_at_idx").on(t.employerId, t.createdAt)
])
