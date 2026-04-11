/**
 * @file Service for importing game data from a CSV file into the database.
 */
import fs from "fs";
import csv from "csv-parser";
import { insertGamesBatch } from "../repositories/gamesRepository.js";

const BATCH_SIZE = 1000;

/**
 * Reads a CSV file and inserts its rows into the database in batches.
 * @param {object} client - The database client
 * @param {string} csvPath - Path to the CSV file
 * @returns {Promise<number>} Total number of rows inserted
 */
export async function importFromCsv(client, csvPath) {
    const rows = []; // Buffer holding the current batch of rows
    let total = 0;

    // Stream the CSV file row by row to avoid loading the entire file into memory
    const stream = fs.createReadStream(csvPath).pipe(csv());

    for await (const row of stream) {
        rows.push(row);

        // Once the batch is full, flush it to the database and reset the buffer
        if (rows.length >= BATCH_SIZE) {
            await insertGamesBatch(client, rows);
            total += rows.length;
            console.log(`Inserted ${total} rows`);
            rows.length = 0; // Reset buffer
        }
    }

    // Insert any remaining rows that didn't fill a complete batch
    if (rows.length > 0) {
        await insertGamesBatch(client, rows);
        total += rows.length;
    }

    return total;
}
