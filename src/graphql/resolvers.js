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
 *            so resolvers can query the database.
 *
 * - info:    Metadata about the query itself (fields requested, schema, etc).
 *            Rarely used in basic resolvers, omitted here.
 */
export const resolvers = {
    Query: {
        // All queries are top-level queries, so parent is null.
        // All queries' args is empty (__) except for `game`.
        // All queries receieve the database pool as context.
        games: async (_, __, { db }) => {
            const { rows } = await db.query("SELECT * FROM games");
            return rows;
        },

        // args contains the id passed by the client, e.g. game(id: 10)
        game: async (_, { id }, { db }) => {
            // $1 is a positional placeholder — pg maps it to the first value in
            // the array [id], keeping the query and values separate to prevent
            // SQL injection
            const { rows } = await db.query(
                "SELECT * FROM games WHERE appid = $1",
                [id]
            );
            return rows[0];
        },

        developer: async (_, { name }, { db }) => {
            const { rows } = await db.query(
                "SELECT DISTINCT developer AS name FROM games WHERE developer = $1",
                [name]
            );
            return rows[0];
        },

        publisher: async (_, { name }, { db }) => {
            const { rows } = await db.query(
                "SELECT DISTINCT publisher AS name FROM games WHERE name = $1",
                [name]
            );
            return rows[0];
        },
    },

    Developer: {
        // parent here is the resolved Developer object from the developers() resolver
        // e.g. { name: "Valve" }. GraphQL calls this resolver automatically for each
        // developer if the client requested games_developed in their query.
        // Name is destructured from parent to know which developer to fetch games for.
        games_developed: async ({ name }, _, { db }) => {
            const { rows } = await db.query(
                "SELECT * FROM games WHERE developer = $1",
                [name]
            );
            return rows;
        },
    },

    Publisher: {
        // Same pattern as Developer.games_developed — parent is the resolved
        // Publisher object e.g. { name: "Valve" }, passed down automatically
        // by GraphQL after the publishers() resolver runs.
        games_published: async ({ name }, _, { db }) => {
            const { rows } = await db.query(
                "SELECT * FROM games WHERE publisher = $1",
                [name]
            );
            return rows;
        },
    },

    Mutation: {
        // Parent is null for all mutations (top-level mutation)
        // args contains all fields passed by the client (name is mandatory).
        addGame: async (_, args, { db }) => {
            const { name, developer, publisher, genres, price, release_date } =
                args;
            const { rows } = await db.query(
                // $1-$6 map positionally to the array values below
                "INSERT INTO games (name, developer, publisher, genres, price, release_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
                [name, developer, publisher, genres, price, release_date]
            );
            return rows[0];
        },

        // args contains appid to identify the game, plus any fields to update
        updateGame: async (_, args, { db }) => {
            const {
                appid,
                name,
                developer,
                publisher,
                genres,
                price,
                release_date,
            } = args;
            const { rows } = await db.query(
                // $1-$6 are the new values, $7 is the appid used to find the row
                "UPDATE games SET name=$1, developer=$2, publisher=$3, genres=$4, price=$5, release_date=$6 WHERE appid=$7 RETURNING *",
                [name, developer, publisher, genres, price, release_date, appid]
            );
            return rows[0];
        },

        deleteGame: async (_, { appid }, { db }) => {
            const { rows } = await db.query(
                "DELETE FROM games WHERE appid=$1 RETURNING *",
                [appid] // [appid] maps to $1
            );
            return rows[0];
        },
    },
};
