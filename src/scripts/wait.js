/**
 * @file Startup utility script that polls the PostgreSQL database
 * until it is ready to accept connections, or exits with code 1
 * after 10 failed attempts.
 *
 * Used by start.sh before seeding and starting the Apollo server.
 */
import { Client } from "pg";

/**
 * Polls the PostgreSQL database until it accepts a connection,
 * retrying once per second up to 10 times.
 * Exits with code 0 on success, code 1 on timeout.
 */

async function waitForDb() {
    const client = new Client({
        user: process.env.DB_USER,
        host: process.env.DB_HOST,
        database: process.env.DB_NAME,
        password: process.env.DB_PASSWORD,
        port: Number(process.env.DB_PORT),
    });

    for (let i = 0; i < 10; i++) {
        try {
            await client.connect();
            await client.end();
            console.log("Postgres is ready.");
            process.exit(0);
        } catch {
            console.log("Waiting for Postgres...");
            await new Promise((res) => setTimeout(res, 1000));
        }
    }
    console.error("Postgres did not become ready in time.");
    process.exit(1);
}

waitForDb();
