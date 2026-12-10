import { db } from "../../shared/db.js";
import { eq } from "drizzle-orm";
import { employers } from "./employer.schema.js";
import { and, ilike, desc, sql } from "drizzle-orm";
import { escapeLike } from "../../shared/like.js";


type ListFilters = { limit: number; offset: number; search?: string; status?: "active" | "inactive" };

export const employerRepository = {

async insert ( input: { name: string; currency: string } ) {
    const [employer] = await db.insert(employers).values(input).returning();
    return employer;
},

async findById ( id: string ) {
    const [employer] = await db.select().from(employers).where(eq(employers.id, id));
    return employer;
},

async update ( id: string, input: { name?: string; currency?: string; status?: "active" | "inactive" } ) {
    const [employer] = await db.update(employers).set(input).where(eq(employers.id, id)).returning();
    return employer;
},

//Doubts over here revise it again and again
async list({ limit, offset, search, status }: ListFilters) {
    const where = and(
      search ? ilike(employers.name, `%${escapeLike(search)}%`) : undefined,
      status ? eq(employers.status, status) : undefined,
    );
    const [data, counted] = await Promise.all([
      db.select().from(employers).where(where)
        .orderBy(desc(employers.createdAt), desc(employers.id))
        .limit(limit).offset(offset),
      db.select({ total: sql<number>`count(*)::int` }).from(employers).where(where),
    ]);
    return { data, total: counted[0]?.total ?? 0 };
  },
}