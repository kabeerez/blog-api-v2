import pg from "pg";
import env from "../../config/env.ts";

const db = new pg.Pool({
    connectionString: env.DATABASE_URL,
});

db.on("error", (err) => {
    console.warn(`database connection lost: ${err.message}`);
});

export async function withTransaction<T>(
    fn: (client: pg.PoolClient) => Promise<T>,
): Promise<T> {
    const client = await db.connect();
    const onError = (err: Error) => {
        console.warn(`database client error: ${err.message}`);
    };
    client.on("error", onError);

    try {
        await client.query("BEGIN");
        const result = await fn(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK").catch(() => undefined);
        throw error;
    } finally {
        client.off("error", onError);
        client.release();
    }
}

export default db;
