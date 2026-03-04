import { createClient } from "./db/client.js";
import { importFromCsv } from "./services/importService.js";
import { ensureGamesTable } from "./repositories/gamesRepository.js";

async function run() {
    const client = createClient();

    await client.connect();

    // Before import, check if database table (games) has already been created
    await ensureGamesTable(client);

    const total = await importFromCsv(client, process.env.CSV_PATH);

    console.log(`✅ Import finished. Total rows processed: ${total}`);

    await client.end();
}

run().catch((err) => {
    console.error("❌ Import failed:", err);
    process.exit(1);
});
