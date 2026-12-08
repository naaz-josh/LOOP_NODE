//only file that will interact with the database
import { desc, eq } from "drizzle-orm";
import { AppError } from "../../shared/errors.js";
import { db } from "../../shared/db.js";
import { users } from "./users.schema.js";


type NewUser = {phone :string, role:string}
type UserPatch ={phone?:string,role?:string,Active?:boolean}


    function isUniqueViolation(err: unknown): boolean {
        const candidates = [err];
        if (typeof err === "object" && err !== null && "cause" in err) {
          candidates.push(err.cause);
        }
      
        return candidates.some(
          (candidate) =>
            typeof candidate === "object" &&
            candidate !== null &&
            "code" in candidate &&
            candidate.code === "23505",
        );
      }


//Every repository method follows one shape:

/*build the query (db.select / insert / update)
add a WHERE on the id when it's one row
add .returning() when you need the row back
translate known database errors into AppError, and rethrow everything else
return plain data and never touch req or res*/

//object with methods that will interact with the database
export const userRepository={
    //insert a new user
    async insert(user:NewUser){
          try{
            const [result]=await db.insert(users).values(user).returning()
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
    
    async list(limit:number,offset:number){
       const results = db.select().from(users).orderBy(desc(users.createdAt)).limit(limit).offset(offset)
       return results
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
