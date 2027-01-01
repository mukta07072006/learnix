import { Pool, type PoolClient } from "pg";
import { notConfigured } from "./errors";

/** Minimal query surface shared by pg clients and the PGlite test adapter. */
export interface Queryable {
  query<T = Record<string, unknown>>(
    text: string,
    params?: unknown[]
  ): Promise<{ rows: T[] }>;
}

let pool: Pool | undefined;

export function databaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getPool(): Pool {
  const url = process.env.DATABASE_URL;
  if (!url) throw notConfigured("Database");
  if (!pool) {
    pool = new Pool({
      connectionString: url,
      // Production must use the provider transaction pooler (Neon/Supabase).
      // Keep this small: serverless instances multiply connections.
      max: Number(process.env.DB_POOL_MAX ?? 5),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      statement_timeout: 10_000,
    });
  }
  return pool;
}

const RETRYABLE = new Set(["40001", "40P01", "23505"]); // serialization, deadlock, unique race

export async function runInTransaction<T>(
  client: Queryable,
  fn: (tx: Queryable) => Promise<T>
): Promise<T> {
  await client.query("BEGIN");
  try {
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  }
}

/** Run fn in one transaction, retrying only safe transient conflicts. */
export async function withTransaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T> {
  const client: PoolClient = await getPool().connect();
  try {
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await runInTransaction(client as unknown as Queryable, fn);
      } catch (error) {
        lastError = error;
        const code = (error as { code?: string }).code;
        if (!code || !RETRYABLE.has(code) || attempt === 2) throw error;
        await new Promise((resolve) => setTimeout(resolve, 25 * (attempt + 1)));
      }
    }
    throw lastError;
  } finally {
    client.release();
  }
}
