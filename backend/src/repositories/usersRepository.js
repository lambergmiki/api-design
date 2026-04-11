/**
 * @file Repository for user-related database operations.
 * @author Miki Lamberg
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

/**
 * Finds an existing OAuth user or creates a new one.
 * Uses the provider's stable numeric id as the unique identifier.
 * @param {object} client - The database client
 * @param {string} provider - OAuth provider name (e.g. "github")
 * @param {string} providerId - Provider's stable (never changes) user ID
 * @param {string} displayName - Used as base for username if creating
 * @returns {Promise<object>} The user row
 */
export async function findOrCreateOAuthUser(
    client,
    { provider, providerId, displayName }
) {
    const existing = await client.query(
        "SELECT * FROM users WHERE provider = $1 AND provider_id = $2",
        [provider, providerId]
    );

    // Return user if found
    if (existing.rows[0]) {
        return existing.rows[0];
    }

    // Otherwise create and insert into users table
    const username = `${displayName}_${providerId}`;

    const result = await client.query(
        "INSERT INTO users (username, provider, provider_id) VALUES ($1, $2, $3) RETURNING *",
        [username, provider, providerId]
    );

    return result.rows[0];
}
