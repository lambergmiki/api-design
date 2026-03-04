import { createClient } from "./db/client.js";
import { importFromCsv } from "./services/importService.js";
import { ensureGamesTable } from "./repositories/gamesRepository.js";

async function run() {
    const client = createClient();

    await client.connect();

    // Ensure schema exists (table format) CHECK #1
    await ensureGamesTable(client);

    // Only import data if table is empty CHECK #2
    const { rows } = await client.query("SELECT COUNT(*) FROM games");
    console.log("rows[0] before parseInt", rows[0]);
    const totalRows = Number(rows[0].count, 10);

    if (totalRows === 0) {
        const total = await importFromCsv(client, process.env.CSV_PATH);
        console.log(`Import finished. Total rows processed: ${total}`);
    } else {
        console.log(`Import skipped. ${totalRows} rows already exist.`);
    }

    await client.end();
}

run().catch((err) => {
    console.error("❌ Import failed:", err);
    process.exit(1);
});
