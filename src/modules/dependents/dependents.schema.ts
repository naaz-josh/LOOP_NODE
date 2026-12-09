import{pgTable,uuid,text,timestamp,date,check,index,foreignKey,unique} from "drizzle-orm/pg-core";
import { employees } from "../auth/employees/employees.schema.js";
import { sql } from "drizzle-orm";

export const dependents=pgTable("dependents",{
    id:uuid("id").primaryKey().defaultRandom(),
    employerId:uuid("employer_id").notNull(),
    employeeId:uuid("employee_id").notNull(),
    fullName:text("full_name").notNull(),
    gender:text("gender").notNull(),
    relation:text("relation").notNull(),
    dateOfBirth:date("date_of_birth", { mode: "string" }),
    createdAt:timestamp("created_at").notNull().defaultNow(),
    updatedAt:timestamp("updated_at").notNull().defaultNow(),
},(t)=>[
    foreignKey({
        name: "dependents_employee_employer_fk",
        columns: [t.employeeId,t.employerId],
        foreignColumns: [employees.id,employees.employerId],
      
    }),
    unique("dependents_id_employee_unique").on(t.id, t.employeeId),
    check("dependents_relation_check", sql`${t.relation} IN ('spouse','child','parent')`),
    index("dependents_employee_idx").on(t.employeeId),
])