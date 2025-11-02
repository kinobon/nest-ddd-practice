import { Provider } from '@nestjs/common';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema';

export interface DrizzleConnection {
  db: NodePgDatabase<typeof schema>;
  pool: Pool;
}

export const DRIZZLE_CONNECTION = 'DRIZZLE_CONNECTION';

export const DrizzleConnectionProvider: Provider = {
  provide: DRIZZLE_CONNECTION,
  useFactory: (): DrizzleConnection | null => {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      return null;
    }

    const pool = new Pool({ connectionString });
    const db = drizzle(pool, { schema });

    return { db, pool };
  },
};
