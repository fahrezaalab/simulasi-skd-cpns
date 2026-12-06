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
    // Koneksi yang macet cepat gagal (lalu dicoba ulang), bukan menggantung.
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    keepAlive: true,
  });

/** Kode error tahap menyambung: query belum sempat berjalan, aman diulang. */
const RETRYABLE = new Set(["ETIMEDOUT", "ENETUNREACH", "ECONNREFUSED", "EAI_AGAIN", "ECONNRESET"]);

function isConnectError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { code?: string; message?: string; errors?: unknown[]; cause?: unknown };
  if (e.code && RETRYABLE.has(e.code)) return true;
  if (e.message && /timeout exceeded when trying to connect|Connection terminated/i.test(e.message)) return true;
  if (Array.isArray(e.errors) && e.errors.length > 0 && e.errors.every(isConnectError)) return true;
  return e.cause ? isConnectError(e.cause) : false;
}

if (!(pool as unknown as { __retry?: boolean }).__retry) {
  const original = pool.query.bind(pool) as (...a: unknown[]) => Promise<unknown>;
  (pool as unknown as { query: unknown }).query = async (...args: unknown[]) => {
    // Panggilan dengan callback dibiarkan apa adanya.
    if (typeof args[args.length - 1] === "function") return original(...args);
    let lastErr: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await original(...args);
      } catch (err) {
        lastErr = err;
        if (!isConnectError(err) || attempt === 2) throw err;
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
    throw lastErr;
  };
  (pool as unknown as { __retry?: boolean }).__retry = true;
}

if (process.env.NODE_ENV !== "production") globalForDb.pgPool = pool;

export const db = drizzle(pool, { schema });

export function isDatabaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}
