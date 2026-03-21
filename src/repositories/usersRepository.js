/**
 * Ensures the users table exists in the database.
 * @param {Object} client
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
