#!/bin/sh
set -e # exit immediately if any command fails

echo "start.sh executed"
echo "Waiting for Postgres DB to load..."
node src/scripts/wait.js # run wait script for pg db
echo "Postgres DB is up!"
node src/db/seed.js # run seed
echo "Seed done!"
echo "Starting server..."
node src/index.js # run apollo server
echo "Server is live!"