//only file that will interact with the database
import { desc, eq,and, sql,ilike } from "drizzle-orm";
import { AppError } from "../../shared/errors.js";
import { db, type DbExecutor } from "../../shared/db.js";
import { users, } from "./users.schema.js";
import { isUniqueViolation } from "../../shared/db-errors.js";
import { escapeLike } from "../../shared/like.js";


type NewUser = { phone: string; role: string; employerId?: string | null }
type UserPatch ={phone?:string,role?:string,Active?:boolean}
export type ListUsersFilters = {
  search?: string;
  role?: "employee" | "hr_admin" | "op_admin" | "doctor";
  isActive?: boolean;
  limit: number;
  offset: number;
};




//Every repository method follows one shape:

/*build the query (db.select / insert / update)
add a WHERE on the id when it's one row
add .returning() when you need the row back
translate known database errors into AppError, and rethrow everything else
return plain data and never touch req or res*/

//object with methods that will interact with the database
export const userRepository={
    //insert a new user
    async insert(user: NewUser, executor: DbExecutor = db){
          try{
            const [result]=await executor.insert(users).values(user).returning()
            return result 
          }
          catch(err){
            if (isUniqueViolation(err)) throw AppError.conflict("Phone number already registered");
            throw err;
          }
    },

    async findById(id:string){
        const [result] = await db.select().from(users).where(eq(users.id,id)).limit(1)
        return result
    },

    async findByPhone(phone: string) {
        const [result] = await db.select().from(users).where(eq(users.phone, phone)).limit(1)
        return result
    },
    
    async list({ search, role, isActive, limit, offset }: ListUsersFilters) {
    const where = and(
    role !== undefined ? eq(users.role, role) : undefined,
    isActive !== undefined ? eq(users.isActive, isActive) : undefined,
    search ? ilike(users.phone, `%${escapeLike(search)}%`) : undefined,
  );
    const [data, counted] = await Promise.all([
    db.select().from(users)
      .where(where)
      .orderBy(desc(users.createdAt), desc(users.id))
      .limit(limit)
      .offset(offset),

    db.select({ total: sql<number>`count(*)::int` })
      .from(users)
      .where(where)
  ]);
     return { data, total: counted[0]?.total ?? 0 };

    },
    async update(id: string, patch: UserPatch){
        try{
            const [row]= await db.update(users).set({...patch,updatedAt:new Date()}).where(eq(users.id,id)).returning()
            return row
        }
        catch(err){
     if (isUniqueViolation(err)) throw AppError.conflict("Phone number already registered");
      throw err;
        }
    }

}
