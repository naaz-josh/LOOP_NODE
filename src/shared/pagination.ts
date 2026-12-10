import { constants } from "node:buffer";
import { z } from "zod";


//GET /employers?limit=10&offset=20	 -----------------------> Skip 20 records and fetch the next 10
export const paginationSchema = z.object({
  limit: z.coerce.number().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});
