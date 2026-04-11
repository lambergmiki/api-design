/**
 * @file PostgreSQL connection pool.
 * Shared across the application via context in Apollo Server.
 */
import { Pool } from "pg";

/**
 * PostgreSQL connection pool instance.
 * Configuration is read from environment variables.
 * @type {Pool}
 */
export const dbClient = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),
});
