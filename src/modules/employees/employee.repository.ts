import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "../../shared/db.js";
import { employees } from "./employees.schema.js";
import { createEmployeeLogin } from "../auth/login-accounts.js";
import { isUniqueViolation } from "../../shared/db-errors.js";
import { AppError } from "../../shared/errors.js";
import { escapeLike } from "../../shared/like.js";

type NewEmployee = {
  fullName: string;
  email: string;
  phone: string;
  dateOfJoining: string;
};

type EmployeePatch = {
  fullName?: string;
  email?: string;
  dateOfJoining?: string;
};

type ListFilters = {
  limit: number;
  offset: number;
  search?: string;
  status?: "active" | "inactive";
};

const belongsToEmployer = (employerId: string, employeeId: string) =>
  and(eq(employees.id, employeeId), eq(employees.employerId, employerId));

async function setStatus(employerId: string, employeeId: string, status: "active" | "inactive") {
  const [employee] = await db
    .update(employees)
    .set({ status, updatedAt: new Date() })
    .where(belongsToEmployer(employerId, employeeId))
    .returning();
  return employee;
}

export const employeeRepository = {
  insertWithLogin: async (employerId: string, input: NewEmployee) => {
    try {
      return await db.transaction(async (tx) => {
        const user = await createEmployeeLogin(
          { phone: input.phone, employerId },
          tx,
        );
        const [employee] = await tx
          .insert(employees)
          .values({
            employerId,
            userId: user.id,
            fullName: input.fullName,
            email: input.email,
            phone: input.phone,
            dateOfJoining: input.dateOfJoining,
          })
          .returning();
        return employee;
      });
    } catch (err) {
      if (isUniqueViolation(err)) throw AppError.conflict("Email or phone already registered");
      throw err;
    }
  },

  async findById(employerId: string, employeeId: string) {
    const [employee] = await db
      .select()
      .from(employees)
      .where(belongsToEmployer(employerId, employeeId))
      .limit(1);
    return employee;
  },

  async list(employerId: string, { limit, offset, search, status }: ListFilters) {
    const term = search ? `%${escapeLike(search)}%` : undefined;
    const where = and(
      eq(employees.employerId, employerId),
      term
        ? or(
            ilike(employees.fullName, term),
            ilike(employees.email, term),
            ilike(employees.phone, term),
          )
        : undefined,
      status ? eq(employees.status, status) : undefined,
    );
    const [data, counted] = await Promise.all([
      db
        .select()
        .from(employees)
        .where(where)
        .orderBy(desc(employees.createdAt), desc(employees.id))
        .limit(limit)
        .offset(offset),
      db.select({ total: sql<number>`count(*)::int` }).from(employees).where(where),
    ]);
    return { data, total: counted[0]?.total ?? 0 };
  },

  async update(employerId: string, employeeId: string, patch: EmployeePatch) {
    try {
      const [employee] = await db
        .update(employees)
        .set({ ...patch, updatedAt: new Date() })
        .where(belongsToEmployer(employerId, employeeId))
        .returning();
      return employee;
    } catch (err) {
      if (isUniqueViolation(err)) throw AppError.conflict("Email or phone already registered");
      throw err;
    }
  },

  deactivate: (employerId: string, employeeId: string) => setStatus(employerId, employeeId, "inactive"),

  activate: (employerId: string, employeeId: string) => setStatus(employerId, employeeId, "active"),
};
