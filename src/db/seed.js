/**
 * @file Database seeding script.
 * Ensures the schema exists and populates the database with data from data/steam.csv.
 *
 * Skips import if data already exists.
 * Runs automatically by start.sh on container startup.
 */
import "dotenv/config"; // for local development
import { dbClient } from "./client.js";
import { importFromCsv } from "../services/importService.js";
import { ensureGamesTable } from "../repositories/gamesRepository.js";
import { ensureUsersTable } from "../repositories/usersRepository.js";

/**
 * Ensures tables exist and imports CSV data if the games table is empty.
 * @returns {Promise<void>}
 */
async function run() {
    await dbClient.connect();

    // Ensure users table exists
    await ensureUsersTable(dbClient);

    // Ensure schema exists (table format) CHECK #1
    await ensureGamesTable(dbClient);

    // Only import data if table is empty CHECK #2
    const { rows } = await dbClient.query("SELECT COUNT(*) FROM games");
    const totalRows = Number(rows[0].count, 10);

    if (totalRows === 0) {
        const total = await importFromCsv(dbClient, process.env.CSV_PATH);
        console.log(`Import finished. Total rows processed: ${total}`);
    } else {
        console.log(`Import skipped. ${totalRows} rows already exist.`);
    }
}

run()
    // Terminate session and connection to database
    .then(() => process.exit(0))
    .catch((err) => {
        console.error("❌ Import failed:", err);
        process.exit(1);
    });
