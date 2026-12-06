import { neon } from '@neondatabase/serverless';

let _sql;
export function getSql() {
  if (!_sql) {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
    _sql = neon(process.env.DATABASE_URL);
  }
  return _sql;
}

// query('SELECT * FROM t WHERE id=$1', [5]) -> array of row objects
export async function query(text, params = []) {
  return getSql().query(text, params);
}
