/**
 * @file Repository for user-related database operations.
 */

/**
 * Ensures the users table exists in the database, otherwise it creates it.
 * Oauth users will have null password, provider, and provider_id set.
 * @param {object} client - The database client
 * @returns {Promise<void>}
 */
export async function ensureUsersTable(client) {
    await client.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password TEXT,
      provider TEXT,
      provider_id TEXT,
      CONSTRAINT users_provider_provider_id_unique UNIQUE (provider, provider_id)
    )
  `);
}
