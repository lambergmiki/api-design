import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { GraphQLError } from "graphql";
import { assertUsernameAvailable, requireAuth } from "../utils/auth.js";
import { assertInteger, assertFound, assertNotEmpty } from "../utils/validate.js";

/**
 * Resolvers define how to fetch the types defined in your schema.
 * Each resolver maps to a field in the schema and queries the database accordingly.
 *
 * Every resolver function accepts up to four arguments in this order:
 * (parent, args, context, info)
 *
 * - parent:  The resolved value of the parent type. For top-level queries
 *            this is always null/undefined since there is
 *            no parent — the query is the starting point.
 *            For nested types like Developer.games_developed, parent is the
 *            already-resolved Developer object. This is what "previous resolver"
 *            means: when GraphQL resolves a Developer, it first runs the
 *            developers() resolver which returns { name: "Valve" }. Then, if
 *            the client also asked for games_developed, GraphQL runs the
 *            games_developed resolver with that { name: "Valve" } object as
 *            the parent. Then games are fetched based on the developer name.
 *
 * - args:    The arguments passed by the client in the query, e.g. game(id: 10)
 *            would give args = { id: 10 }.
 *
 * - context: Shared object injected into every resolver. Database pool (db) is used
 *            so resolvers can query the database and user (user) for auth checks with JWT.
 *
 * - info:    Metadata about the query itself (fields requested, schema, etc).
 *            Rarely used in basic resolvers, omitted here.
 */
export const resolvers = {
    Query: {
        /**
         * Fetches a paginated list of games.
         * Optionally filtered by genre and/or sorted by ascending or descending order.
         *
         * Builds the SQL query dynamically based on provided arguments.
         * params[] is built in order, and each value maps to its positional
         * placeholder ($1, $2, $3) in the query string.
         *
         * Example with genre="action", limit=10, offset=0:
         *
         *   params after genre:  ["%action%"]
         *   params after limit:  ["%action%", 10]
         *   params after offset: ["%action%", 10, 0]
         *
         *   query:
         *     SELECT * FROM games
         *     WHERE genres ILIKE $1
         *     LIMIT $2
         *     OFFSET $3
         *
         *   pg maps:
         *     $1 → "%action%"
         *     $2 → 10
         *     $3 → 0
         */
        games: async (_, { sortOrder, genre, limit = 20, offset = 0 }, { db }) => {
            let query = "SELECT * FROM games"; // Base query
            let countQuery = "SELECT COUNT(*) FROM games"; // Query for total no of results

            // Parameter container - each value pushed here maps to $1, $2, $3 etc.
            // in the query string, in order.
            const params = [];

            // OPTIONAL FILTER: insert genre into query
            if (genre) {
                params.push(`%${genre}%`);
                query += ` WHERE genres ILIKE $${params.length}`;
                countQuery += ` WHERE genres ILIKE $${params.length}`;
            }

            // OPTIONAL SORTING: insert direction into query
            let direction;
            if (sortOrder === "DESC") {
                direction = "DESC";
            } else {
                direction = "ASC";
            }
            query += ` ORDER BY positive_ratings ${direction}`;

            // PAGINATION
            // Push limit and offset after genre (if any), so their $N positions are correct
            params.push(limit);
            query += ` LIMIT $${params.length}`;

            params.push(offset);
            query += ` OFFSET $${params.length}`;

            const { rows } = await db.query(query, params);

            // Genre param is passed only if genre is selected
            const { rows: countRows } = await db.query(
                countQuery,
                genre ? [`%${genre}%`] : []
            );

            return {
                games: rows,
                // count comes back as a string from postgres, Number() converts it
                totalCount: Number(countRows[0].count),
                limit,
                offset,
            };
        },

        /**
         * Fetches a single game by its appid.
         * The same pattern applies to developer() and publisher() — single row
         * lookup by name, returning the row or undefined if not found.
         * @param {object} _ - Unused parent
         * @param {object} args - Query arguments
         * @param {string} args.id - The appid to look up
         * @param {object} context - Apollo context
         * @param {object} context.db - Database client
         * @returns {object|undefined} The matching game row, or undefined if not found
         */
        game: async (_, { id }, { db }) => {
            assertInteger(id, "appid");
            // $1 is a positional placeholder — pg maps it to the first value in
            // the array [id], keeping the query and values separate to prevent
            // SQL injection
            const { rows } = await db.query("SELECT * FROM games WHERE appid = $1", [id]);

            assertFound(rows[0], "Game with appid", id);

            return rows[0];
        },

        developer: async (_, { name }, { db }) => {
            const { rows } = await db.query(
                "SELECT DISTINCT developer AS name FROM games WHERE developer = $1",
                [name]
            );

            assertFound(rows[0], "Developer", name);

            return rows[0];
        },

        publisher: async (_, { name }, { db }) => {
            const { rows } = await db.query(
                "SELECT DISTINCT publisher AS name FROM games WHERE publisher = $1",
                [name]
            );

            assertFound(rows[0], "Publisher", name);

            return rows[0];
        },
    },

    Developer: {
        // parent here is the resolved Developer object from the developers() resolver
        // e.g. { name: "Valve" }. GraphQL calls this resolver automatically for each
        // developer if the client requested games_developed in their query.
        // Name is destructured from parent to know which developer to fetch games for.
        games_developed: async ({ name }, _, { db }) => {
            const { rows } = await db.query("SELECT * FROM games WHERE developer = $1", [
                name,
            ]);
            return rows;
        },
    },

    Publisher: {
        // Same pattern as Developer.games_developed — parent is the resolved
        // Publisher object e.g. { name: "Valve" }, passed down automatically
        // by GraphQL after the publishers() resolver runs.
        games_published: async ({ name }, _, { db }) => {
            const { rows } = await db.query("SELECT * FROM games WHERE publisher = $1", [
                name,
            ]);
            return rows;
        },
    },

    Mutation: {
        addGame: async (_, args, { db, user }) => {
            requireAuth(user);

            assertNotEmpty(args.name, "Name");

            const { name, developer, publisher, genres, price, release_date } = args;
            const { rows } = await db.query(
                // $1-$6 map positionally to the array values below
                "INSERT INTO games (name, developer, publisher, genres, price, release_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
                [name, developer, publisher, genres, price, release_date]
            );
            return rows[0];
        },

        // args contains appid to identify the game, plus any fields to update
        updateGame: async (_, args, { db, user }) => {
            requireAuth(user);
            assertInteger(args.appid, "appid");

            const { appid, name, developer, publisher, genres, price, release_date } =
                args;
            const { rows } = await db.query(
                // $1-$6 are the new values, $7 is the appid used to find the row
                "UPDATE games SET name=$1, developer=$2, publisher=$3, genres=$4, price=$5, release_date=$6 WHERE appid=$7 RETURNING *",
                [name, developer, publisher, genres, price, release_date, appid]
            );

            // Check if resource was found, or throw error
            assertFound(rows[0], "Game with appid", args.appid);

            return rows[0];
        },

        deleteGame: async (_, { appid }, { db, user }) => {
            requireAuth(user);
            assertInteger(appid, "appid");

            const { rows } = await db.query(
                "DELETE FROM games WHERE appid=$1 RETURNING *",
                [appid]
            );

            // Check if resource was found, or throw error
            assertFound(rows[0], "Game with appid", appid);

            return rows[0];
        },

        // AUTH
        register: async (_, { username, password }, { db }) => {
            assertNotEmpty(username, "Username");
            assertNotEmpty(password, "Password");

            await assertUsernameAvailable(db, username);

            const hashed = await bcrypt.hash(password, 10);
            await db.query("INSERT INTO users (username, password) VALUES ($1, $2)", [
                username,
                hashed,
            ]);

            return "User registered successfully";
        },

        login: async (_, { username, password }, { db }) => {
            assertNotEmpty(username, "Username");
            assertNotEmpty(password, "Password");

            const { rows } = await db.query("SELECT * FROM users WHERE username = $1", [
                username,
            ]);
            const user = rows[0];
            // If matching username is not found, or password is invalid, return custom error.
            if (!user || !(await bcrypt.compare(password, user.password))) {
                throw new GraphQLError("Invalid username or password", {
                    extensions: { code: "UNAUTHENTICATED" },
                });
            }
            const token = jwt.sign({ username }, process.env.JWT_SECRET, {
                expiresIn: "1h",
            });
            return { token };
        },
    },
};
