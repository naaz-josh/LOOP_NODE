import {Pool} from 'pg'
import { drizzle } from "drizzle-orm/node-postgres";
import {config} from '../config/index.js'

export const pool = new Pool({
    connectionString: config.databaseUrl
})

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type DbExecutor = typeof db | Tx;
export const db = drizzle(pool)