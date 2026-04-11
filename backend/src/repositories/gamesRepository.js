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
    const columns = 18; // each game row has 18 fields

    const values = []; // the actual data values [appid, name, release_date, ...price; appid, name, ...]
    const placeholders = []; // the positional placeholders ($1, $2, $3...) that match the above values in order

    rows.forEach((row, rowIndex) => {
        // each row gets its own block of 18 slots
        // row 0 gets $1-$18, row 1 gets $19-$36, etc.
        const baseIndex = rowIndex * columns;

        // pull all 18 values out of the row object in the same order as the SQL columns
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

        // build the ($1, $2, ...) string for this row
        // colIndex 0 + baseIndex 0 + 1 = $1, colIndex 1 + baseIndex 0 + 1 = $2, etc.
        const rowPlaceholders = rowValues.map(
            (_, colIndex) => `$${baseIndex + colIndex + 1}`
        );

        // add this row's ($1, $2...) group to the list
        placeholders.push(`(${rowPlaceholders.join(",")})`);

        // add this row's actual values to the flat list
        values.push(...rowValues);
    });

    // by now placeholders = ["($1,$2...,$18)", "($19,$20...,$36)", ...]
    // and values = [appid, name, ..., price; appid, ...]
    // postgres matches them up positionally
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
  `; // if the game already exists, skip it instead of crashing

    // fire the single query with all rows at once instead of one query per row
    await client.query(query, values);
}
