import { Pool, QueryResult, QueryResultRow } from 'pg';

// Verilənlər bazası bağlantı hovuzu (Connection Pool)
const pool = new Pool({
    connectionString: process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/biznes_tv_db",
});

export async function query<T extends QueryResultRow = any>(
    text: string, 
    params?: any[]
): Promise<QueryResult<T>> {
    const client = await pool.connect();
    try {
        const res = await client.query<T>(text, params);
        return res;
    } finally {
        client.release();
    }
}