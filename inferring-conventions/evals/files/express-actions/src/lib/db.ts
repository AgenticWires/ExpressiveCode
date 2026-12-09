import pg from 'pg';
const pool = new pg.Pool();
export const db = { query: (sql: string, params: unknown[] = []) => pool.query(sql, params) };
