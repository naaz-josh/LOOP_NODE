import { and, desc, eq, ilike, sql } from "drizzle-orm";
import { db } from "../../shared/db.js";
import { dependents } from "./dependents.schema.js";
import { AppError } from "../../shared/errors.js";
import { isForeignKeyViolation } from "../../shared/db-errors.js";
import { escapeLike } from "../../shared/like.js";

type NewDependent = {
  fullName: string;
  gender: string;
  relation: "spouse" | "child" | "parent";
  dateOfBirth?: string;
};

type DependentPatch = {
  fullName?: string;
  gender?: string;
  relation?: "spouse" | "child" | "parent";
  dateOfBirth?: string | null;
};

type ListFilters = {
  limit: number;
  offset: number;
  search?: string;
  relation?: "spouse" | "child" | "parent";
};

const belongsToEmployee = (employerId: string, employeeId: string, dependentId: string) =>
  and(
    eq(dependents.id, dependentId),
    eq(dependents.employeeId, employeeId),
    eq(dependents.employerId, employerId),
  );

export const dependentRepository = {
  async insert(employerId: string, employeeId: string, input: NewDependent) {
    try {
      const [dependent] = await db
        .insert(dependents)
        .values({ employerId, employeeId, ...input })
        .returning();
      return dependent;
    } catch (err) {
      if (isForeignKeyViolation(err)) throw AppError.notFound("Employee");
      throw err;
    }
  },

  async findById(employerId: string, employeeId: string, dependentId: string) {
    const [dependent] = await db
      .select()
      .from(dependents)
      .where(belongsToEmployee(employerId, employeeId, dependentId))
      .limit(1);
    return dependent;
  },

  async list(employerId: string, employeeId: string, { limit, offset, search, relation }: ListFilters) {
    const where = and(
      eq(dependents.employerId, employerId),
      eq(dependents.employeeId, employeeId),
      search ? ilike(dependents.fullName, `%${escapeLike(search)}%`) : undefined,
      relation ? eq(dependents.relation, relation) : undefined,
    );
    const [data, counted] = await Promise.all([
      db
        .select()
        .from(dependents)
        .where(where)
        .orderBy(desc(dependents.createdAt), desc(dependents.id))
        .limit(limit)
        .offset(offset),
      db.select({ total: sql<number>`count(*)::int` }).from(dependents).where(where),
    ]);
    return { data, total: counted[0]?.total ?? 0 };
  },

  async update(employerId: string, employeeId: string, dependentId: string, patch: DependentPatch) {
    const [dependent] = await db
      .update(dependents)
      .set({ ...patch, updatedAt: new Date() })
      .where(belongsToEmployee(employerId, employeeId, dependentId))
      .returning();
    return dependent;
  },
};
