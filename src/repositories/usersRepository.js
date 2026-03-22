/**
 * @file Repository for user-related database operations.
 */

/**
 * Ensures the users table exists in the database, otherwise it creates it.
 * @param {object} client - The database client
 * @returns {Promise<void>}
 */
export async function ensureUsersTable(client) {
    await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);
}
