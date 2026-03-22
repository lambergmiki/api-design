/**
 * @file Repository for communicating with the database
 * @author Miki Lamberg
 */
/**

 * Ensure that a Postgres database with a table named 'games' exists,
 * otherwise it is created.
 * @param {Object} client - The database client
 * @returns {Promise<void>}
 */

export async function ensureGamesTable(client) {
    await client.query(`
    CREATE TABLE IF NOT EXISTS games (
      appid BIGSERIAL PRIMARY KEY,
      name TEXT,
      release_date DATE,
      english BOOLEAN,
      developer TEXT,
      publisher TEXT,
      platforms TEXT,
      required_age INTEGER,
      categories TEXT,
      genres TEXT,
      steamspy_tags TEXT,
      achievements INTEGER,
      positive_ratings INTEGER,
      negative_ratings INTEGER,
      average_playtime INTEGER,
      median_playtime INTEGER,
      owners TEXT,
      price NUMERIC
    )
  `);
}

/**
 * Insert game data in batches to not overload memory.
 * @param {object} client - The database client
 * @param {object[]} rows - Array of game objects to insert
 * @returns {Promise<void>}
 */
export async function insertGamesBatch(client, rows) {
    const columns = 18;
    const values = [];
    const placeholders = [];

    rows.forEach((row, rowIndex) => {
        const baseIndex = rowIndex * columns;

        const rowValues = [
            row.appid,
            row.name,
            row.release_date,
            row.english,
            row.developer,
            row.publisher,
            row.platforms,
            row.required_age,
            row.categories,
            row.genres,
            row.steamspy_tags,
            row.achievements,
            row.positive_ratings,
            row.negative_ratings,
            row.average_playtime,
            row.median_playtime,
            row.owners,
            row.price,
        ];

        const rowPlaceholders = rowValues.map(
            (_, colIndex) => `$${baseIndex + colIndex + 1}`
        );

        placeholders.push(`(${rowPlaceholders.join(",")})`);
        values.push(...rowValues);
    });

    const query = `
    INSERT INTO games (
      appid, name, release_date, english, developer,
      publisher, platforms, required_age, categories,
      genres, steamspy_tags, achievements,
      positive_ratings, negative_ratings,
      average_playtime, median_playtime,
      owners, price
    )
    VALUES ${placeholders.join(",")}
    ON CONFLICT (appid) DO NOTHING
  `;

    await client.query(query, values);
}
