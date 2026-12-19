import { drizzle } from 'drizzle-orm/d1';
import { env } from 'cloudflare:workers';
import * as schema from './schema';

export const getDb = (d1: D1Database) => drizzle(d1, { schema });

/** The database for the current request. */
export const requestDb = () => getDb(env.DB);
