import { drizzle } from 'drizzle-orm/libsql';
import { createClient } from '@libsql/client';
import * as schema from './schema';

let _db: ReturnType<typeof drizzle> | null = null;

export function getDb() {
  if (!_db) {
    const url = process.env.TURSO_DATABASE_URL || 'file:./data/blog.db';
    const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
    _db = drizzle(client, { schema });
  }
  return _db;
}

export { schema };
