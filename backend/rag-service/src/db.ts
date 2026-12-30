import { Pool, type PoolClient, type QueryResultRow } from 'pg';
import { config } from './config.js';

export const pool = new Pool({ connectionString: config.DATABASE_URL, ssl: config.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : undefined, max: 10 });
export function query<T extends QueryResultRow>(text: string, values: unknown[] = []) { return pool.query<T>(text, values); }
export async function transaction<T>(callback: (client: PoolClient) => Promise<T>) { const client = await pool.connect(); try { await client.query('BEGIN'); const result = await callback(client); await client.query('COMMIT'); return result; } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); } }
