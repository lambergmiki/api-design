import fs from "fs";
import csv from "csv-parser";
import { insertGamesBatch } from "../repositories/gamesRepository.js";

const BATCH_SIZE = 1000;

export async function importFromCsv(client, csvPath) {
    const rows = [];
    let total = 0;

    const stream = fs.createReadStream(csvPath).pipe(csv());

    for await (const row of stream) {
        rows.push(row);

        if (rows.length >= BATCH_SIZE) {
            await insertGamesBatch(client, rows);
            total += rows.length;
            console.log(`Inserted ${total} rows`);
            rows.length = 0;
        }
    }

    if (rows.length > 0) {
        await insertGamesBatch(client, rows);
        total += rows.length;
    }

    console.log(total);
    return total;
}
