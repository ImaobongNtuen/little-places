// Spins up an in-memory Postgres (PGlite) with Supabase-like auth/storage stand-ins and
// every migration applied, so RLS can be tested without Docker or a cloud project.
import { PGlite } from '@electric-sql/pglite';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');

export async function createTestDb() {
  const db = new PGlite();
  await db.exec(readFileSync(join(root, 'tests', 'stubs.sql'), 'utf8'));

  const migrations = readdirSync(join(root, 'migrations'))
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of migrations) {
    await db.exec(readFileSync(join(root, 'migrations', file), 'utf8'));
  }

  // Supabase grants table access to these roles by default; RLS then does the real filtering.
  await db.exec(`
    grant usage on schema public to anon, authenticated;
    grant all on all tables in schema public to anon, authenticated;
    grant execute on all functions in schema public to anon, authenticated;
  `);
  return db;
}

export type Db = Awaited<ReturnType<typeof createTestDb>>;

/** Run queries as a signed-in user, as a guest (null), then switch back to the superuser. */
export async function as<T>(db: Db, userId: string | null, fn: () => Promise<T>): Promise<T> {
  await db.exec(`set role ${userId ? 'authenticated' : 'anon'}`);
  await db.query(`select set_config('request.jwt.claim.sub', $1, false)`, [userId ?? '']);
  try {
    return await fn();
  } finally {
    await db.exec(`reset role`);
    await db.query(`select set_config('request.jwt.claim.sub', '', false)`);
  }
}

export async function rows<T = Record<string, unknown>>(
  db: Db,
  sql: string,
  params: unknown[] = [],
) {
  return (await db.query<T>(sql, params)).rows;
}

/** Expect a statement to be rejected (by RLS or a constraint). */
export async function rejects(db: Db, sql: string, params: unknown[] = []) {
  try {
    await db.query(sql, params);
  } catch {
    return true;
  }
  return false;
}
