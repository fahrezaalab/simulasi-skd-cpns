import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/**
 * Koneksi PostgreSQL (Neon atau PostgreSQL lain) lewat DATABASE_URL.
 * Pool disimpan di globalThis agar tidak membuat koneksi baru di setiap hot-reload.
 */
const globalForDb = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForDb.pgPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 5,
  });

if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;

export const db = drizzle(pool, { schema });

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}
